const mongoose = require("mongoose");

const ADMIN_DEPARTMENTS = [
  "vendor_management",
  "customer_management",
  "lead_management",
  "category_management",
  "subscription_management",
  "finance_management",
  "advertisement_management",
  "notification_management",
  "reports_analytics",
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

    // "super_admin" has full platform access.
    // "admin" represents a department manager.
    adminType: {
      type: String,
      required: true,
      enum: ["admin", "super_admin"],
      default: "admin",
    },

    // Department assigned to an admin manager.
    // Null is retained for backward compatibility.
    department: {
      type: String,
      enum: ADMIN_DEPARTMENTS,
      default: null,
      index: true,
    },

    // Individual permissions can be customized by Super Admin.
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
