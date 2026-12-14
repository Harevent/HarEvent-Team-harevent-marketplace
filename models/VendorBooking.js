const mongoose = require("mongoose");

const vendorBookingSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },

    bookedDate: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate booked dates for the same vendor
vendorBookingSchema.index(
  {
    vendorId: 1,
    bookedDate: 1,
  },
  {
    unique: true,
  },
);

module.exports = mongoose.model("VendorBooking", vendorBookingSchema);
