
const mongoose = require("mongoose");
const Vendor = require("../models/Vendor");
const SubscriptionPlan = require("../models/SubscriptionPlan");
const VendorSubscription = require("../models/VendorSubscription");

// GET: List vendor applications.
async function getVendorApplications(req, res, next) {
  try {
    const {
      status = "pending",
      page = 1,
      limit = 10,
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !["pending", "approved", "rejected"].includes(status) ||
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status or pagination parameters.",
      });
    }

    const filter = {
      approvalStatus: status,
      deletedAt: null,
    };

    const skip = (pageNumber - 1) * limitNumber;

    const [vendors, total] = await Promise.all([
      Vendor.find(filter)
        .select("-__v")
        .populate("userId", "fullName phoneNumber email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      Vendor.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: vendors.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: vendors,
    });
  } catch (error) {
    return next(error);
  }
}

// GET: View one vendor application.
async function getVendorApplicationById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    const vendor = await Vendor.findOne({
      _id: id,
      deletedAt: null,
    })
      .select("-__v")
      .populate("userId", "fullName phoneNumber email")
      .populate("categoryIds", "name slug")
      .populate("eventTypeIds", "name slug")
      .populate("reviewedBy", "fullName")
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: vendor,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH: Approve a vendor and activate the free Basic subscription.
async function approveVendor(req, res, next) {
  let session;

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    session = await mongoose.startSession();

    let approvedVendor;
    let subscription;

    await session.withTransaction(async () => {
      // Find the pending vendor.
      const vendor = await Vendor.findOne({
        _id: id,
        approvalStatus: "pending",
        deletedAt: null,
      }).session(session);

      if (!vendor) {
        throw new Error("VENDOR_NOT_PENDING");
      }

      // Find the configured active Basic plan.
      const basicPlan = await SubscriptionPlan.findOne({
        name: "BASIC",
        isActive: true,
      }).session(session);

      if (!basicPlan) {
        throw new Error("BASIC_PLAN_NOT_CONFIGURED");
      }

      // Prevent a duplicate active subscription.
      const existingActiveSubscription = await VendorSubscription.findOne({
        vendorId: vendor._id,
        status: "active",
      }).session(session);

      if (existingActiveSubscription) {
        throw new Error("ACTIVE_SUBSCRIPTION_EXISTS");
      }

      const approvedAt = new Date();
      const expiresAt = new Date(approvedAt);
      expiresAt.setUTCFullYear(expiresAt.getUTCFullYear() + 1);

      // Approve the vendor.
      vendor.approvalStatus = "approved";
      vendor.isActive = true;
      vendor.rejectionReason = null;
      vendor.reviewedBy = req.user.userId;
      vendor.reviewedAt = approvedAt;

      await vendor.save({ session });

      // Activate an existing pending Basic subscription, if present.
      const pendingSubscription =
        await VendorSubscription.findOneAndUpdate(
          {
            vendorId: vendor._id,
            planId: basicPlan._id,
            status: "pending",
          },
          {
            $set: {
              status: "active",
              startsAt: approvedAt,
              expiresAt,
            },
          },
          {
            new: true,
            runValidators: true,
            session,
          },
        );

      if (pendingSubscription) {
        subscription = pendingSubscription;
      } else {
        // Create a Basic subscription if no pending request exists.
        const selectedCategoryIds = vendor.categoryIds;

        const priceBreakdown = selectedCategoryIds.map((categoryId) => ({
          categoryId,
          amount: 0,
          currency: basicPlan.currency || "INR",
        }));

        const [createdSubscription] = await VendorSubscription.create(
          [
            {
              vendorId: vendor._id,
              planId: basicPlan._id,
              selectedCategoryIds,
              priceBreakdown,
              finalAmount: 0,
              status: "active",
              startsAt: approvedAt,
              expiresAt,
            },
          ],
          { session },
        );

        subscription = createdSubscription;
      }

      approvedVendor = vendor;
    });

    return res.status(200).json({
      success: true,
      message:
        "Vendor approved and Basic subscription activated successfully.",
      data: {
        vendor: approvedVendor,
        subscription,
      },
    });
  } catch (error) {
    if (error.message === "VENDOR_NOT_PENDING") {
      const exists = await Vendor.exists({
        _id: req.params.id,
        deletedAt: null,
      });

      return res.status(exists ? 409 : 404).json({
        success: false,
        message: exists
          ? "Vendor application has already been reviewed."
          : "Vendor application not found.",
      });
    }

    if (error.message === "BASIC_PLAN_NOT_CONFIGURED") {
      return res.status(409).json({
        success: false,
        message: "Active Basic subscription plan is not configured.",
      });
    }

    if (
      error.message === "ACTIVE_SUBSCRIPTION_EXISTS" ||
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message: "Vendor already has an active subscription.",
      });
    }

    return next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

// PATCH: Reject a pending vendor application.
async function rejectVendor(req, res, next) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    if (
      typeof rejectionReason !== "string" ||
      !rejectionReason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required.",
      });
    }

    const vendor = await Vendor.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "pending",
        deletedAt: null,
      },
      {
        $set: {
          approvalStatus: "rejected",
          isActive: false,
          rejectionReason: rejectionReason.trim(),
          reviewedBy: req.user.userId,
          reviewedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!vendor) {
      const exists = await Vendor.exists({
        _id: id,
        deletedAt: null,
      });

      return res.status(exists ? 409 : 404).json({
        success: false,
        message: exists
          ? "Vendor application has already been reviewed."
          : "Vendor application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor rejected successfully.",
      data: vendor,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getVendorApplications,
  getVendorApplicationById,
  approveVendor,
  rejectVendor,
};
