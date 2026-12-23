const mongoose = require("mongoose");

const vendorOnboardingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    businessName: {
      type: String,
      required: true,
      trim: true,
    },

    serviceCategory: {
      type: String,
      required: true,
      trim: true,
    },

    primaryCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    subcategoryIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },
    ],
    city: {
      type: String,
      required: true,
      trim: true,
    },
    cityCode: {
      type: String,
      required: true,
      trim: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
    },
    districtCode: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    stateCode: {
      type: String,
      required: true,
      trim: true,
    },

    serviceCities: {
      type: [String],
      default: function () {
        return this.city ? [this.city] : [];
      },
    },

    typicalResponseTime: {
      type: String,
      default: "Within 6 hours",
    },

    documents: {
      pan: {
        publicId: { type: String, default: "" },
        secureUrl: { type: String, default: "" },
        originalName: { type: String, default: "" },
        uploadedAt: { type: Date, default: null },
        status: {
          type: String,
          enum: ["not_submitted", "pending", "approved", "rejected"],
          default: "not_submitted",
        },
        rejectionReason: { type: String, default: "" },
        reviewedAt: { type: Date, default: null },
      },
      gst: {
        publicId: { type: String, default: "" },
        secureUrl: { type: String, default: "" },
        originalName: { type: String, default: "" },
        uploadedAt: { type: Date, default: null },
        status: {
          type: String,
          enum: ["not_submitted", "pending", "approved", "rejected"],
          default: "not_submitted",
        },
        rejectionReason: { type: String, default: "" },
        reviewedAt: { type: Date, default: null },
      },
      businessLicense: {
        publicId: { type: String, default: "" },
        secureUrl: { type: String, default: "" },
        originalName: { type: String, default: "" },
        uploadedAt: { type: Date, default: null },
        status: {
          type: String,
          enum: ["not_submitted", "pending", "approved", "rejected"],
          default: "not_submitted",
        },
        rejectionReason: { type: String, default: "" },
        reviewedAt: { type: Date, default: null },
      },
    },

    profilePhoto: {
      publicId: { type: String, default: "" },
      secureUrl: { type: String, default: "" },
      uploadedAt: { type: Date, default: null },
    },
    portfolioMedia: [
      {
        publicId: { type: String, required: true },
        secureUrl: { type: String, required: true },
        resourceType: {
          type: String,
          enum: ["image", "video"],
          required: true,
        },
        originalName: { type: String, default: "" },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],

    services: [
      {
        id: {
          type: String,
          required: true,
        },
        name: {
          type: String,
          required: true,
          trim: true,
        },
        showOnCustomerPage: {
          type: Boolean,
          default: true,
        },
        isCustom: {
          type: Boolean,
          default: false,
        },
      },
    ],

    brochures: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        publicId: {
          type: String,
          required: true,
        },
        secureUrl: {
          type: String,
          required: true,
        },
        originalName: {
          type: String,
          default: "",
        },
        size: {
          type: Number,
          default: 0,
        },
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    status: {
      type: String,
      enum: ["draft", "pending", "under_review", "completed", "rejected"],
      default: "draft",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("VendorOnboarding", vendorOnboardingSchema);
