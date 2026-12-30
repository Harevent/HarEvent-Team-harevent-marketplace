const mongoose = require("mongoose");

const leadAssignmentSchema = new mongoose.Schema(
  {
    enquiryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
      index: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
      index: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
  },
  { timestamps: true },
);

leadAssignmentSchema.index({ enquiryId: 1, assignedAt: -1 });

leadAssignmentSchema.index(
  { enquiryId: 1, vendorId: 1 },
  { unique: true },
);

module.exports = mongoose.model("LeadAssignment", leadAssignmentSchema);