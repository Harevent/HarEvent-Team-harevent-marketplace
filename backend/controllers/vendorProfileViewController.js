const mongoose = require("mongoose");

const ProfileView = require("../models/ProfileView");
const Customer = require("../models/Customer");
const User = require("../models/User");
const Vendor = require("../models/Vendor");

// Get the start of today's date in Indian Standard Time (UTC+05:30).
function getIndiaDayStart(date = new Date()) {
  const indiaDate = new Date(date.getTime() + 330 * 60 * 1000);

  const year = indiaDate.getUTCFullYear();
  const month = indiaDate.getUTCMonth();
  const day = indiaDate.getUTCDate();

  return new Date(Date.UTC(year, month, day) - 330 * 60 * 1000);
}

// POST /api/profile-views/:vendorId
async function recordVendorProfileView(req, res, next) {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can record profile views.",
      });
    }

    const { vendorId } = req.params;

    if (!mongoose.isValidObjectId(vendorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    const [vendor, customer] = await Promise.all([
      Vendor.findById(vendorId).select("_id").lean(),
      Customer.findOne({ userId: req.user.userId }).lean(),
    ]);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found.",
      });
    }

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found.",
      });
    }

    const user = await User.findById(req.user.userId)
      .select("fullName email phoneNumber")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    const now = new Date();
    const viewDate = getIndiaDayStart(now);

    const result = await ProfileView.updateOne(
      {
        vendorId: vendor._id,
        customerId: customer._id,
        viewDate,
      },
      {
        $setOnInsert: {
          vendorId: vendor._id,
          customerId: customer._id,
          customerNameSnapshot: user.fullName,
          customerEmailSnapshot: user.email,
          customerPhoneSnapshot: user.phoneNumber,
          customerCitySnapshot: customer.city || "",
          viewDate,
          viewedAt: now,
          countedInTotal: false,
        },
      },
      { upsert: true },
    );

    return res.status(200).json({
      success: true,
      message: result.upsertedCount
        ? "Profile view recorded."
        : "Today's profile view was already recorded.",
      isNewView: result.upsertedCount > 0,
    });
  } catch (error) {
    // Protect against simultaneous duplicate requests.
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        message: "Today's profile view was already recorded.",
        isNewView: false,
      });
    }

    return next(error);
  }
}

// GET /api/vendor/profile-views
async function getVendorProfileViews(req, res, next) {
  try {
    const views = await ProfileView.find({
      vendorId: req.user.vendorId,
    })
      .sort({ viewDate: -1, viewedAt: -1 })
      .lean();

    const totalViews = views.filter((view) => view.countedInTotal).length;

    const newCustomers = views.filter((view) => !view.countedInTotal).length;

    return res.status(200).json({
      success: true,
      data: {
        totalViews,
        newCustomers,
        views: views.map((view) => ({
          id: view._id,
          customerId: view.customerId,
          name: view.customerNameSnapshot,
          email: view.customerEmailSnapshot,
          phone: view.customerPhoneSnapshot,
          city: view.customerCitySnapshot,
          viewedAt: view.viewedAt,
          viewDate: view.viewDate,
          countedInTotal: view.countedInTotal,
          source: "Vendor profile",
        })),
      },
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/vendor/profile-views/acknowledge
async function acknowledgeVendorProfileViews(req, res, next) {
  try {
    const { viewIds } = req.body;

    if (
      !Array.isArray(viewIds) ||
      viewIds.length === 0 ||
      viewIds.length > 500 ||
      !viewIds.every((id) => mongoose.isValidObjectId(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid list of profile view IDs.",
      });
    }

    const result = await ProfileView.updateMany(
      {
        _id: { $in: viewIds },
        vendorId: req.user.vendorId,
        countedInTotal: false,
      },
      {
        $set: { countedInTotal: true },
      },
    );

    return res.status(200).json({
      success: true,
      message: "Profile views acknowledged successfully.",
      acknowledgedCount: result.modifiedCount,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  recordVendorProfileView,
  getVendorProfileViews,
  acknowledgeVendorProfileViews,
};
