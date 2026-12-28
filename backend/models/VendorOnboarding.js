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

    ownerName: {
      type: String,
      default: "",
      trim: true,
    },
    addressLine: {
      type: String,
      default: "",
      trim: true,
    },

    pincode: {
      type: String,
      default: "",
      trim: true,
    },

    startingPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    experienceYears: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    whatsapp: {
      type: String,
      default: "",
      trim: true,
    },

    website: {
      type: String,
      default: "",
      trim: true,
    },

    instagram: {
      type: String,
      default: "",
      trim: true,
    },

    facebook: {
      type: String,
      default: "",
      trim: true,
    },

    contactPhone: {
      type: String,
      default: "",
      trim: true,
    },

    contactEmail: {
      type: String,
      default: "",
      trim: true,
    },

    documents: {
      pan: {
        publicId: { type: String, default: "" },
        secureUrl: { type: String, default: "" },
        originalName: { type: String, default: "" },
        uploadedAt: { type: Date, default: null },
        status: {
          type: String,
          enum: ["not_submitted", "pending", "approved", "rejected", "resubmitted",],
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
  enum: [
    "draft",
    "pending",
    "under_review",
    "changes_requested",
    "resubmitted",
    "approved",
    "completed",
    "rejected",
  ],
  default: "draft",
},

    requestChangesNote: {
      type: String,
      default: "",
      trim: true,
    },

    requestedFields: {
      type: [String],
      default: [],
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    lastSubmittedAt: {
  type: Date,
  default: null,
},
    resubmissionHistory: {
  type: [
    {
      submittedAt: {
        type: Date,
        required: true,
      },
      note: {
        type: String,
        default: "",
      },
      requestedFields: {
        type: [String],
        default: [],
      },
    },
  ],
  default: [],
},
  },
  { timestamps: true },
);

module.exports = mongoose.model("VendorOnboarding", vendorOnboardingSchema);
