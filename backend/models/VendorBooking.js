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

    status: {
      type: String,
      enum: ["blocked", "booked"],
      default: "blocked",
      required: true,
    },

    reason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate manual entries for the same vendor and date.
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
