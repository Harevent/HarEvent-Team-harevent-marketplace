
const mongoose = require("mongoose");

const packageCategoryPriceSchema = new mongoose.Schema(
  {
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptionPlan",
      required: true,
      index: true,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },

    // Price is stored in INR (rupees), not paise.
    amount: {
      type: Number,
      required: true,
      min: [0, "Package price cannot be negative"],
      validate: {
        validator: (value) =>
          Number.isFinite(value) && Number.isSafeInteger(value),
        message: "Package price must be a valid whole number",
      },
    },

    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      enum: ["INR"],
      default: "INR",
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// One price per membership plan and vendor category.
packageCategoryPriceSchema.index(
  { planId: 1, categoryId: 1 },
  { unique: true },
);

module.exports = mongoose.model(
  "PackageCategoryPrice",
  packageCategoryPriceSchema,
);
