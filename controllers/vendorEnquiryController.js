const LeadAssignment = require("../models/LeadAssignment");
const mongoose = require("mongoose");
const Enquiry = require("../models/Enquiry");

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
    const { status, vendorResponse, quotedAmount } = req.body;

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

    // A quotation is required when the vendor accepts an enquiry.
    if (status === "accepted") {
      if (
        typeof quotedAmount !== "number" ||
        !Number.isFinite(quotedAmount) ||
        quotedAmount < 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "A valid non-negative quoted amount is required to accept an enquiry.",
        });
      }

      enquiry.quotedAmount = quotedAmount;
      enquiry.bookingStatus = "awaiting_customer";
    } else if (quotedAmount !== undefined) {
      return res.status(400).json({
        success: false,
        message:
          "Quoted amount can only be provided when accepting an enquiry.",
      });
    }

    enquiry.status = status;
    enquiry.statusUpdatedAt = new Date();

    if (vendorResponse !== undefined) {
      enquiry.vendorResponse = vendorResponse.trim();
    }

    await enquiry.save();

    return res.status(200).json({
      success: true,
      message:
        status === "accepted"
          ? "Enquiry accepted and quotation sent successfully."
          : "Enquiry status updated successfully.",
      data: enquiry,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/vendor/enquiries/:id/complete
async function completeVendorBooking(req, res, next) {
  try {
    const { id } = req.params;
    const vendorId = req.user?.vendorId;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    if (!vendorId) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const completedEnquiry = await Enquiry.findOneAndUpdate(
      {
        _id: id,
        vendorId,
        status: "accepted",
        bookingStatus: "confirmed",
      },
      {
        $set: {
          bookingStatus: "completed",
          completedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!completedEnquiry) {
      const enquiry = await Enquiry.findOne({
        _id: id,
        vendorId,
      }).select("status bookingStatus");

      if (!enquiry) {
        return res.status(404).json({
          success: false,
          message: "Enquiry not found.",
        });
      }

      return res.status(409).json({
        success: false,
        message:
          "Only confirmed bookings can be marked as completed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking marked as completed successfully.",
      data: completedEnquiry,
    });
  } catch (error) {
    return next(error);
  }
}



// GET /api/vendor/enquiries/assigned
async function getAssignedVendorEnquiries(req, res, next) {
  try {
    const assignments = await LeadAssignment.find({
      vendorId: req.user.vendorId,
    })
      .populate("enquiryId")
      .sort({ assignedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/vendor/enquiries/:id/assignment
async function getAssignedVendorEnquiryById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const assignment = await LeadAssignment.findOne({
      enquiryId: id,
      vendorId: req.user.vendorId,
    })
      .populate("enquiryId")
      .lean();

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assigned enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    return next(error);
  }
}



module.exports = {
  getVendorEnquiries,
  getVendorEnquiryById,
  updateVendorEnquiryStatus,
  completeVendorBooking,
  getAssignedVendorEnquiries,
  getAssignedVendorEnquiryById,
};
