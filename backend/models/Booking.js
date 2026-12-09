const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    // Original customer enquiry
    enquiryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
      unique: true,
    },

    // Customer and vendor references
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },

    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
      index: true,
    },

    // Booking reference
    bookingNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    // Customer details snapshot
    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },

    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    // Event details
    eventTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EventType",
      required: true,
    },

    eventDate: {
      type: Date,
      required: true,
    },

    eventLocation: {
      type: String,
      trim: true,
      default: "",
    },

    guestCount: {
      type: Number,
      min: 1,
      default: null,
    },

    requiredServices: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },
    ],

    // Financial details
    budget: {
      type: Number,
      min: 0,
      default: 0,
    },

    quotedAmount: {
      type: Number,
      min: 0,
      default: null,
    },

    finalAmount: {
      type: Number,
      min: 0,
      default: null,
    },

    currency: {
      type: String,
      default: "INR",
      uppercase: true,
      trim: true,
    },

    // Booking lifecycle
    status: {
      type: String,
      enum: ["awaiting_customer", "confirmed", "completed", "cancelled"],
      default: "awaiting_customer",
      required: true,
    },

    // Vendor notes
    vendorNotes: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    // Cancellation information
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    cancelledBy: {
      type: String,
      enum: ["customer", "vendor", "admin", null],
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    confirmedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Vendor booking dashboard
bookingSchema.index({
  vendorId: 1,
  status: 1,
  eventDate: 1,
});

// Customer booking dashboard
bookingSchema.index({
  customerId: 1,
  createdAt: -1,
});

// Calendar queries
bookingSchema.index({
  vendorId: 1,
  eventDate: 1,
});

module.exports = mongoose.model("Booking", bookingSchema);
