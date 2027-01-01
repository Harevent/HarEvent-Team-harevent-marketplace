const { sendTemplate } = require("../services/emailService");
const mongoose = require("mongoose");
const VendorBooking = require("../models/VendorBooking");
const { vendorBookingSchema } = require("../validators/vendorBookingValidator");
const Enquiry = require("../models/Enquiry");
const Vendor = require("../models/Vendor");

// POST /api/vendor/bookings
// Manually mark a date as blocked or booked.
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

    const { bookedDate, status, reason } = validation.data;

    // An accepted Harevent booking always takes priority.
    const alreadyBooked = await Enquiry.exists({
      vendorId,
      eventDate: bookedDate,
      status: "accepted",
    });

    if (alreadyBooked) {
      return res.status(409).json({
        success: false,
        message: "This date already has an accepted Harevent booking.",
      });
    }

    const booking = await VendorBooking.create({
      vendorId,
      bookedDate,
      status,
      reason,
    });

    if (req.user?.email && booking.status === "booked") sendTemplate(req.user.email, "bookingConfirmed", req.user.fullName || req.user.name ||  "Vendor", `Booking for ${ "customer"} on ${bookedDate}`).catch(() => {});
    return res.status(201).json({
      success: true,
      message:
        status === "booked"
          ? "Manual booking added successfully."
          : "Date blocked successfully.",
      data: booking,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This date is already booked or blocked.",
      });
    }

    return next(error);
  }
}

// GET /api/vendor/bookings
// Retrieve this vendor's manually managed dates.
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

// GET /api/vendor/bookings/calendar
// Retrieve manually managed dates and accepted Harevent bookings.
async function getVendorCalendarAvailability(req, res, next) {
  try {
    const vendorId = req.user?.vendorId;

    if (!vendorId) {
      return res.status(403).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const [manualDates, acceptedBookings] = await Promise.all([
      VendorBooking.find({ vendorId })
        .select("_id bookedDate status reason")
        .sort({ bookedDate: 1 })
        .lean(),

      Enquiry.find({
        vendorId,
        status: "accepted",
      })
        .select("_id eventDate")
        .sort({ eventDate: 1 })
        .lean(),
    ]);

    // Keep separate arrays so the frontend can distinguish
    // manual bookings from manually blocked dates.
    const blockedDates = manualDates.filter(
      (booking) => booking.status !== "booked",
    );

    const manualBookedDates = manualDates.filter(
      (booking) => booking.status === "booked",
    );

    return res.status(200).json({
      success: true,
      data: {
        blockedDates,
        manualBookedDates,
        bookedDates: acceptedBookings,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE /api/vendor/bookings/:id
// Remove only a manually managed date belonging to this vendor.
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
        message: "Invalid booking ID.",
      });
    }

    const deletedBooking = await VendorBooking.findOneAndDelete({
      _id: id,
      vendorId,
    });

    if (!deletedBooking) {
      return res.status(404).json({
        success: false,
        message: "Manual booking or blocked date not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        deletedBooking.status === "booked"
          ? "Manual booking removed successfully."
          : "Blocked date removed successfully.",
      data: deletedBooking,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/vendor/bookings/public/:vendorId/calendar
// Publicly retrieve calendar availability for a vendor profile.
async function getPublicVendorCalendarAvailability(req, res, next) {
  try {
    const { vendorId } = req.params;

    // Accept either the Mongo id or the public vendor id used in profile URLs.
    const vendor = mongoose.isValidObjectId(vendorId)
      ? await Vendor.findById(vendorId).select("_id").lean()
      : await Vendor.findOne({ publicVendorId: vendorId }).select("_id").lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found.",
      });
    }

    const resolvedVendorId = vendor._id;

    const [manualDates, acceptedBookings] = await Promise.all([
      VendorBooking.find({ vendorId: resolvedVendorId })
        .select("_id bookedDate status")
        .sort({ bookedDate: 1 })
        .lean(),

      Enquiry.find({
        vendorId: resolvedVendorId,
        status: "accepted",
      })
        .select("_id eventDate")
        .sort({ eventDate: 1 })
        .lean(),
    ]);

    const blockedDates = manualDates.filter(
      (booking) => booking.status === "blocked",
    );

    const manualBookedDates = manualDates.filter(
      (booking) => booking.status === "booked",
    );

    return res.status(200).json({
      success: true,
      data: {
        blockedDates,
        manualBookedDates,
        bookedDates: acceptedBookings,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createVendorBooking,
  getVendorBookings,
  deleteVendorBooking,
  getVendorCalendarAvailability,
  getPublicVendorCalendarAvailability,
};
