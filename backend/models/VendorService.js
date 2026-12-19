const mongoose = require("mongoose");

const vendorServiceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

vendorServiceSchema.index({ categoryId: 1, slug: 1 }, { unique: true });

vendorServiceSchema.index({
  categoryId: 1,
  isActive: 1,
  sortOrder: 1,
});

module.exports = mongoose.model("VendorService", vendorServiceSchema);
