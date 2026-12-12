const mongoose = require("mongoose");

const vendorPackageSchema = new mongoose.Schema(
  {
    // Authenticated account that owns this package.
    // This exists even before vendor approval.
    userId: {
      type: String,
      required: true,
      index: true,
    },

    // Linked when the Vendor document is created.
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      default: null,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    price: {
      type: Number,
      required: true,
      min: 1,
    },

    inclusions: {
      type: [String],
      required: true,
      validate: {
        validator: (items) =>
          Array.isArray(items) &&
          items.length > 0 &&
          items.every(
            (item) => typeof item === "string" && item.trim().length > 0,
          ),
        message: "At least one valid package inclusion is required.",
      },
    },

    published: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

vendorPackageSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("VendorPackage", vendorPackageSchema);
