const mongoose = require("mongoose");
const Counter = require("./Counter");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function containsUniqueObjectIds(values) {
  if (!Array.isArray(values)) return true;
  if (values.some((value) => value == null)) return true;

  const normalizedValues = values.map((value) => value.toString());
  return new Set(normalizedValues).size === normalizedValues.length;
}

function containsUniqueStrings(values) {
  if (!Array.isArray(values)) return true;

  const normalizedValues = values.map((value) => value.trim().toLowerCase());
  return new Set(normalizedValues).size === normalizedValues.length;
}

const selectedCategorySchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    serviceIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Category",
        },
      ],
      default: [],
      validate: {
        validator: containsUniqueObjectIds,
        message: "Service IDs must not contain duplicates",
      },
    },
  },
  { _id: false },
);

const locationSchema = new mongoose.Schema(
  {
    address: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
<<<<<<< HEAD
=======
    cityCode: {
      type: String,
      trim: true,
      default: "",
    },
>>>>>>> origin/deployment
    state: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      trim: true,
      default: "India",
    },
  },
  { _id: false },
);

const vendorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    publicVendorId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    categoryIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Category",
        },
      ],
      required: true,
      validate: [
        {
          validator: (values) => values.length >= 1,
          message: "At least one category is required",
        },
        {
          validator: containsUniqueObjectIds,
          message: "Category IDs must not contain duplicates",
        },
      ],
    },
    selectedCategories: {
      type: [selectedCategorySchema],
      default: [],
      validate: [
        {
          validator(values) {
            const selectedCategoryIds = values
              .map((selection) => selection.categoryId)
              .filter(Boolean);

            if (selectedCategoryIds.length !== values.length) return true;

            return containsUniqueObjectIds(selectedCategoryIds);
          },
          message: "Selected categories must not contain duplicates",
        },
        {
          validator(values) {
            if (!Array.isArray(this.categoryIds)) return true;

            const categoryIds = new Set(
              this.categoryIds.map((categoryId) => categoryId.toString()),
            );

            return values.every(
              (selection) =>
                !selection.categoryId ||
                categoryIds.has(selection.categoryId.toString()),
            );
          },
          message: "Each selected category must also exist in categoryIds",
        },
      ],
    },

    selectedVendorServiceIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "VendorService",
        },
      ],
      default: [],
      validate: {
        validator: containsUniqueObjectIds,
        message: "Selected vendor service IDs must not contain duplicates",
      },
    },
    customServices: {
      type: [
        {
          _id: false,
          name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
          },
          showOnCustomerPage: {
            type: Boolean,
            default: true,
          },
        },
      ],
      default: [],
    },
    eventTypeIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "EventType",
        },
      ],
<<<<<<< HEAD
      required: true,
      validate: [
        {
          validator: (values) => values.length >= 1,
          message: "At least one event type is required",
        },
        {
          validator: containsUniqueObjectIds,
          message: "Event type IDs must not contain duplicates",
        },
      ],
=======
      default: [],
      validate: {
        validator: containsUniqueObjectIds,
        message: "Event type IDs must not contain duplicates",
      },
>>>>>>> origin/deployment
    },
    contactPhone: {
      type: String,
      required: true,
      trim: true,
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: undefined,
      set: (value) => {
        if (typeof value === "string" && value.trim() === "") {
          return undefined;
        }
        return value;
      },
      match: [EMAIL_PATTERN, "Contact email address is invalid"],
    },

    whatsapp: {
      type: String,
      trim: true,
      default: "",
    },
    website: {
      type: String,
      trim: true,
      default: "",
    },
    instagram: {
      type: String,
      trim: true,
      default: "",
    },
    facebook: {
      type: String,
      trim: true,
      default: "",
    },
    district: {
      type: String,
      trim: true,
      default: "",
    },
<<<<<<< HEAD
=======
    districtCode: {
      type: String,
      trim: true,
      default: "",
    },
>>>>>>> origin/deployment
    pincode: {
      type: String,
      trim: true,
      default: "",
    },
    experienceYears: {
      type: String,
      trim: true,
      default: "",
    },
<<<<<<< HEAD
=======
    typicalResponseTime: {
      type: String,
      trim: true,
      default: "Within 6 hours",
    },
>>>>>>> origin/deployment

    location: {
      type: locationSchema,
      required: true,
    },
    serviceAreas: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
      validate: [
        {
          validator: (values) => values.every((value) => value.length > 0),
          message: "Service areas must not contain blank values",
        },
        {
          validator: containsUniqueStrings,
          message: "Service areas must not contain duplicates",
        },
      ],
    },
    images: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
      validate: {
        validator: (values) => values.every((value) => value.length > 0),
        message: "Images must not contain blank values",
      },
    },

    portfolioMedia: {
      type: [
        {
          publicId: {
            type: String,
            required: true,
          },
          secureUrl: {
            type: String,
            required: true,
          },
          resourceType: {
            type: String,
            enum: ["image", "video"],
            required: true,
          },
          originalName: {
            type: String,
            default: "",
          },
          uploadedAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
      default: [],
    },

    profilePhoto: {
      publicId: { type: String, default: "" },
      secureUrl: { type: String, default: "" },
    },

    brochures: {
      type: [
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
      default: [],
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

    startingPrice: {
      type: Number,
      min: [0, "Starting price cannot be negative"],
    },
    currency: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      default: "INR",
    },
    approvalStatus: {
      type: String,
      required: true,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: null,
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
    isActive: {
      type: Boolean,
      default: false,
    },
<<<<<<< HEAD
=======
    isSuspended: {
      type: Boolean,
      default: false,
    },
    suspensionReason: {
      type: String,
      trim: true,
      default: "",
    },
    suspendedAt: {
      type: Date,
      default: null,
    },
    suspendedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
>>>>>>> origin/deployment
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

vendorSchema.index({
  approvalStatus: 1,
  isActive: 1,
  deletedAt: 1,
  "location.city": 1,
  categoryIds: 1,
});

vendorSchema.pre("validate", async function () {
  if (!this.isNew || this.publicVendorId) return;

  const counter = await Counter.findOneAndUpdate(
    { _id: "vendor" },
    { $inc: { sequence: 1 } },
    { new: true, upsert: true },
  );

  this.publicVendorId = `HEV${String(counter.sequence).padStart(2, "0")}`;
});

module.exports = mongoose.model("Vendor", vendorSchema);
