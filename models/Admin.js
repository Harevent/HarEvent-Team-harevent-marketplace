
const mongoose = require("mongoose");

const ADMIN_DEPARTMENTS = [
  "vendor_manager",
  "customer_manager",
  "category_manager",
  "lead_manager",
  "subscription_manager",
  "payment_finance_manager",
  "advertisement_manager",
  "reports_analytics_manager",
];

function containsUniquePermissions(values) {
  if (!Array.isArray(values)) return true;

  const normalizedValues = values.map((value) => value.trim().toLowerCase());
  return new Set(normalizedValues).size === normalizedValues.length;
}

const adminSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    adminType: {
      type: String,
      required: true,
      enum: ["admin", "super_admin"],
      default: "admin",
    },
    department: {
      type: String,
      enum: ADMIN_DEPARTMENTS,
      default: null,
      index: true,
    },
    permissions: {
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
          message: "Permissions must not contain blank values",
        },
        {
          validator: containsUniquePermissions,
          message: "Permissions must not contain duplicates",
        },
      ],
    },
    provisionedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    provisionedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { timestamps: true },
);

adminSchema.index({ adminType: 1, department: 1 });

module.exports = mongoose.model("Admin", adminSchema);
