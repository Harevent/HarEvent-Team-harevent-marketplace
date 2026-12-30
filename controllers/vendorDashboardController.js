
const Booking = require("../models/Booking");
const Vendor = require("../models/Vendor");
const Enquiry = require("../models/Enquiry");
const VendorSubscription = require("../models/VendorSubscription");

const ENQUIRY_STATUSES = [
  "pending",
  "viewed",
  "accepted",
  "rejected",
  "cancelled",
];

// GET /api/vendor/dashboard
async function getVendorDashboard(req, res, next) {
  try {
    const { userId, vendorId } = req.user;

    if (!vendorId) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const vendor = await Vendor.findOne({
      _id: vendorId,
      userId,
      deletedAt: null,
    })
      .select(
        "publicVendorId businessName description categoryIds eventTypeIds contactPhone contactEmail location serviceAreas images startingPrice currency approvalStatus rejectionReason isActive createdAt updatedAt",
      )
      .populate("categoryIds", "name slug")
      .populate("eventTypeIds", "name slug")
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const enquiryCounts = await Promise.all(
      ENQUIRY_STATUSES.map((status) =>
        Enquiry.countDocuments({
          vendorId,
          status,
        }),
      ),
    );

    const enquiries = Object.fromEntries(
      ENQUIRY_STATUSES.map((status, index) => [
        status,
        enquiryCounts[index],
      ]),
    );

    enquiries.total = enquiryCounts.reduce(
      (total, count) => total + count,
      0,
    );

    const subscription = await VendorSubscription.findOne({
      vendorId,
      status: "active",
    })
      .select(
        "planId selectedCategoryIds finalAmount status startsAt expiresAt createdAt",
      )
      .populate({
        path: "planId",
        select: "name slug priceAmount currency billingPeriod features",
      })
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        vendor,
        enquiries,
        subscription: subscription || null,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/vendor/dashboard/bookings
// Retrieve actual customer bookings belonging to the authenticated vendor.
async function getVendorBookingHistory(req, res, next) {
  try {
    const vendorId = req.user?.vendorId;

    if (!vendorId) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const bookings = await Booking.find({ vendorId })
      .select(
        "bookingNumber customerId customerName customerPhone customerEmail eventTypeId eventDate eventLocation guestCount requiredServices budget quotedAmount finalAmount currency status confirmedAt completedAt cancelledAt createdAt",
      )
      .populate("eventTypeId", "name slug")
      .sort({
        eventDate: 1,
        createdAt: -1,
      })
      .lean();

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getVendorDashboard,
  getVendorBookingHistory,
};
