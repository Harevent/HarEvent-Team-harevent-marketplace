const VendorBooking = require("../models/VendorBooking");
const { vendorBookingSchema } = require("../validators/vendorBookingValidator");

// POST /api/vendor/bookings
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
      message: "Booked date added successfully.",
      data: booking,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This date is already booked by you.",
      });
    }

    return next(error);
  }
}

// GET /api/vendor/bookings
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

module.exports = {
  createVendorBooking,
  getVendorBookings,
};
