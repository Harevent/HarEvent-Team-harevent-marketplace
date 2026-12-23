const mongoose = require("mongoose");

const leadAssignmentSchema = new mongoose.Schema(
  {
    // Original customer enquiry
    enquiryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
      index: true,
    },

    // Vendor receiving this enquiry
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
      index: true,
    },

    // Admin who assigned the enquiry
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Assignment date
    assignedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    // Individual vendor response status
    status: {
      type: String,
      enum: [
        "assigned",
        "contacted",
        "follow_up_required",
        "converted",
        "lost",
        "cancelled",
      ],
      default: "assigned",
      required: true,
    },

    // Additional notes from admin or vendor
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    statusUpdatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Enquiry assignment history
leadAssignmentSchema.index({
  enquiryId: 1,
  assignedAt: -1,
});

// Vendor received leads
leadAssignmentSchema.index({
  vendorId: 1,
  status: 1,
  assignedAt: -1,
});

// Admin lead status filtering
leadAssignmentSchema.index({
  status: 1,
  assignedAt: -1,
});

module.exports = mongoose.model("LeadAssignment", leadAssignmentSchema);
