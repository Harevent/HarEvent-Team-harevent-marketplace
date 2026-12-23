const mongoose = require("mongoose");

const profileViewSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    customerNameSnapshot: {
      type: String,
      required: true,
      trim: true,
    },

    customerEmailSnapshot: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    customerPhoneSnapshot: {
      type: String,
      required: true,
      trim: true,
    },

    customerCitySnapshot: {
      type: String,
      default: "",
      trim: true,
    },

    // Indian Standard Time calendar-day start, stored as a Date.
    viewDate: {
      type: Date,
      required: true,
    },

    viewedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    // False = pending New Customer.
    // True = included in Total Views.
    countedInTotal: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// One customer can create only one view record
// for the same vendor on the same Indian Standard Time calendar day.
profileViewSchema.index(
  { vendorId: 1, customerId: 1, viewDate: 1 },
  { unique: true },
);

profileViewSchema.index({ vendorId: 1, viewDate: -1 });

module.exports = mongoose.model("ProfileView", profileViewSchema);
