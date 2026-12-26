const mongoose = require("mongoose");

const proposedChangesSchema = new mongoose.Schema(
  {
    businessName: { type: String, trim: true },
    ownerName: { type: String, trim: true },
    category: { type: String, trim: true },

    mobile: { type: String, trim: true },
    whatsapp: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },

    addressLine: { type: String, trim: true },
    addressCity: { type: String, trim: true },
    district: { type: String, trim: true },
    state: { type: String, trim: true },
    pincode: { type: String, trim: true },

    cities: {
      type: [String],
      default: undefined,
    },

    startingPrice: {
      type: Number,
      min: 0,
    },

    experienceYears: { type: String, trim: true },
    description: { type: String, trim: true },
    profilePhoto: {
      publicId: { type: String, trim: true },
      secureUrl: { type: String, trim: true },
    },
<<<<<<< HEAD
=======
    portfolioMedia: {
      type: [
        {
          publicId: { type: String, trim: true },
          secureUrl: { type: String, trim: true },
          resourceType: {
            type: String,
            enum: ["image", "video"],
          },
          originalName: { type: String, trim: true },
          uploadedAt: { type: Date },
        },
      ],
      default: undefined,
    },
    brochures: {
      type: [
        {
          title: { type: String, trim: true },
          publicId: { type: String, trim: true },
          secureUrl: { type: String, trim: true },
          originalName: { type: String, trim: true },
          size: { type: Number },
          uploadedAt: { type: Date },
        },
      ],
      default: undefined,
    },
>>>>>>> origin/deployment

    website: { type: String, trim: true },
    instagram: { type: String, trim: true },
    facebook: { type: String, trim: true },

    typicalResponseTime: { type: String, trim: true },
  },
  { _id: false },
);

const vendorProfileChangeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    changes: {
      type: proposedChangesSchema,
      required: true,
    },

    status: {
      type: String,
<<<<<<< HEAD
      enum: ["pending", "approved", "rejected"],
=======
      enum: ["pending", "approved", "rejected", "request_changes"],
>>>>>>> origin/deployment
      default: "pending",
      index: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },
<<<<<<< HEAD
=======

    reviewNote: {
      type: String,
      trim: true,
      default: "",
    },

    requestedFields: {
      type: [String],
      default: [],
    },
>>>>>>> origin/deployment
  },
  { timestamps: true },
);

// A vendor can have only one pending change request at a time.
vendorProfileChangeSchema.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "pending" },
  },
);

module.exports = mongoose.model(
  "VendorProfileChange",
  vendorProfileChangeSchema,
);
