const { sendTemplate } = require("../services/emailService");
const mongoose = require("mongoose");
const Enquiry = require("../models/Enquiry");
const VendorBooking = require("../models/VendorBooking");

const VALID_TRANSITIONS = {
  pending: ["viewed", "accepted", "rejected"],
  viewed: ["accepted", "rejected"],
  accepted: [],
  rejected: [],
  cancelled: [],
};

// GET /api/vendor/enquiries
async function getVendorEnquiries(req, res, next) {
  try {
    const enquiries = await Enquiry.find({
      vendorId: req.user.vendorId,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      data: enquiries,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/vendor/enquiries/:id
async function getVendorEnquiryById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await Enquiry.findOne({
      _id: id,
      vendorId: req.user.vendorId,
    }).lean();

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: enquiry,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/vendor/enquiries/:id/status
async function updateVendorEnquiryStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, vendorResponse } = req.body;
    if (
      typeof status !== "string" ||
      !Object.prototype.hasOwnProperty.call(VALID_TRANSITIONS, status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status.",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await Enquiry.findOne({
      _id: id,
      vendorId: req.user.vendorId,
    });

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const allowedStatuses = VALID_TRANSITIONS[enquiry.status] || [];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change enquiry status from ${enquiry.status} to ${status}.`,
      });
    }

    if (
      vendorResponse !== undefined &&
      (typeof vendorResponse !== "string" ||
        vendorResponse.trim().length > 2000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Vendor response must be a string of at most 2000 characters.",
      });
    }

    if (status === "accepted") {
      const manuallyBlockedDate = await VendorBooking.exists({
        vendorId: enquiry.vendorId,
        bookedDate: enquiry.eventDate,
      });

      const alreadyBookedDate = await Enquiry.exists({
        vendorId: enquiry.vendorId,
        eventDate: enquiry.eventDate,
        status: "accepted",
        _id: { $ne: enquiry._id },
      });

      if (manuallyBlockedDate || alreadyBookedDate) {
        return res.status(409).json({
          success: false,
          message:
            "This date is unavailable. It may already be blocked or booked.",
        });
      }
    }

    enquiry.status = status;
    enquiry.statusUpdatedAt = new Date();

    if (vendorResponse !== undefined) {
      enquiry.vendorResponse = vendorResponse.trim();
    }

    await enquiry.save();

    if (enquiry.email && vendorResponse) sendTemplate(enquiry.email, "vendorReply", enquiry.customerNameSnapshot || "Customer", vendorResponse).catch(() => {});
    if (enquiry.email && status === "accepted") sendTemplate(enquiry.email, "bookingConfirmed", enquiry.customerNameSnapshot || "Customer", enquiry.eventDate ? `Event date: ${enquiry.eventDate}` : "").catch(() => {});
    if (enquiry.email && status === "accepted") sendTemplate(enquiry.email, "thankYou", enquiry.customerNameSnapshot || "Customer", "").catch(() => {});
    return res.status(200).json({
      success: true,
      message: "Enquiry status updated successfully.",
      data: enquiry,
    });
  } catch (error) {
    // Handle concurrent acceptance of the same vendor/date.
    if (
      error.code === 11000 &&
      error.keyPattern?.vendorId &&
      error.keyPattern?.eventDate
    ) {
      return res.status(409).json({
        success: false,
        message: "This date has already been booked.",
      });
    }

    return next(error);
  }
}

module.exports = {
  getVendorEnquiries,
  getVendorEnquiryById,
  updateVendorEnquiryStatus,
};
