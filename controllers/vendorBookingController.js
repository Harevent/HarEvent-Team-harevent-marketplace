
const mongoose = require("mongoose");
const VendorBooking = require("../models/VendorBooking");
const { vendorBookingSchema } = require("../validators/vendorBookingValidator");

// POST /api/vendor/bookings
// Manually block a date for this vendor.
async function createVendorBooking(req, res, next) {
  try {
    const vendorId = req.user?.vendorId;

    if (!vendorId) {
      return res.status(403).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const validation = vendorBookingSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.error.issues,
      });
    }

    const booking = await VendorBooking.create({
      vendorId,
      bookedDate: validation.data.bookedDate,
    });

    return res.status(201).json({
      success: true,
      message: "Unavailable date added successfully.",
      data: booking,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This date is already blocked by you.",
      });
    }

    return next(error);
  }
}

// GET /api/vendor/bookings
// Retrieve this vendor's manually blocked dates.
async function getVendorBookings(req, res, next) {
  try {
    const vendorId = req.user?.vendorId;

    if (!vendorId) {
      return res.status(403).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const bookings = await VendorBooking.find({ vendorId })
      .sort({ bookedDate: 1 })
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

// DELETE /api/vendor/bookings/:id
// Remove only this vendor's manually blocked date.
async function deleteVendorBooking(req, res, next) {
  try {
    const vendorId = req.user?.vendorId;
    const { id } = req.params;

    if (!vendorId) {
      return res.status(403).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blocked date ID.",
      });
    }

    const deletedBooking = await VendorBooking.findOneAndDelete({
      _id: id,
      vendorId,
    });

    if (!deletedBooking) {
      return res.status(404).json({
        success: false,
        message: "Blocked date not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Blocked date removed successfully.",
      data: deletedBooking,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createVendorBooking,
  getVendorBookings,
  deleteVendorBooking,
};
