
const mongoose = require("mongoose");

const Enquiry = require("../models/Enquiry");
const LeadAssignment = require("../models/LeadAssignment");
const Vendor = require("../models/Vendor");
const EventType = require("../models/EventType");

const MAX_VENDOR_IDS = 50;
const MAX_NOTES_LENGTH = 2000;

function validateNotes(notes) {
  if (notes === undefined) return null;

  if (typeof notes !== "string" || notes.trim().length > MAX_NOTES_LENGTH) {
    return "Notes must be a string of at most 2000 characters.";
  }

  return null;
}

function validateVendorIds(vendorIds) {
  if (
    !Array.isArray(vendorIds) ||
    vendorIds.length === 0 ||
    vendorIds.length > MAX_VENDOR_IDS
  ) {
    return `Provide between 1 and ${MAX_VENDOR_IDS} vendor IDs.`;
  }

  if (!vendorIds.every((id) => mongoose.isValidObjectId(id))) {
    return "One or more vendor IDs are invalid.";
  }

  const normalizedIds = vendorIds.map(String);

  if (new Set(normalizedIds).size !== normalizedIds.length) {
    return "Duplicate vendor IDs are not allowed in one request.";
  }

  return null;
}

async function getEligibleVendors(enquiry, vendorIds) {
  const eventType = await EventType.findOne({
    _id: enquiry.eventTypeId,
    isActive: true,
  })
    .select("_id vendorCategoryIds")
    .lean();

  if (!eventType) {
    return {
      error: "The enquiry event type is unavailable.",
      status: 409,
    };
  }

  const vendors = await Vendor.find({
    _id: { $in: vendorIds },
    approvalStatus: "approved",
    isActive: true,
    isSuspended: { $ne: true },
    deletedAt: null,
  }).lean();

  if (vendors.length !== vendorIds.length) {
    return {
      error:
        "One or more vendors do not exist, are not approved and active, or are suspended.",
      status: 400,
    };
  }

  const allowedCategoryIds = new Set(
    (eventType.vendorCategoryIds || []).map(String),
  );

  const requiredServices = (enquiry.requiredServices || []).map(String);

  for (const vendor of vendors) {
    const supportsEventType = (vendor.eventTypeIds || []).some(
      (id) => String(id) === String(enquiry.eventTypeId),
    );

    if (!supportsEventType) {
      return {
        error: `Vendor ${vendor.businessName} does not support this event type.`,
        status: 400,
      };
    }

    const compatibleCategories = (vendor.categoryIds || [])
      .map(String)
      .filter((id) => allowedCategoryIds.has(id));

    if (compatibleCategories.length === 0) {
      return {
        error: `Vendor ${vendor.businessName} does not support the required event category.`,
        status: 400,
      };
    }

    if (requiredServices.length > 0) {
      const offeredServices = new Set();

      for (const selection of vendor.selectedCategories || []) {
        const categoryId = String(selection.categoryId);

        if (!allowedCategoryIds.has(categoryId)) continue;

        for (const serviceId of selection.serviceIds || []) {
          offeredServices.add(String(serviceId));
        }
      }

      const missingServices = requiredServices.filter(
        (serviceId) => !offeredServices.has(serviceId),
      );

      if (missingServices.length > 0) {
        return {
          error: `Vendor ${vendor.businessName} does not offer all services requested in this enquiry.`,
          status: 400,
        };
      }
    }
  }

  return { vendors };
}

async function createAssignments(req, res, vendorIds, notes) {
  const { id: enquiryId } = req.params;

  if (!mongoose.isValidObjectId(enquiryId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid lead ID.",
    });
  }

  const notesError = validateNotes(notes);

  if (notesError) {
    return res.status(400).json({
      success: false,
      message: notesError,
    });
  }

  const vendorIdsError = validateVendorIds(vendorIds);

  if (vendorIdsError) {
    return res.status(400).json({
      success: false,
      message: vendorIdsError,
    });
  }

  if (!mongoose.isValidObjectId(req.user?.userId)) {
    return res.status(401).json({
      success: false,
      message: "Authenticated Admin ID is unavailable.",
    });
  }

  const enquiry = await Enquiry.findById(enquiryId).lean();

  if (!enquiry) {
    return res.status(404).json({
      success: false,
      message: "Lead not found.",
    });
  }

  if (enquiry.status === "cancelled") {
    return res.status(409).json({
      success: false,
      message: "A cancelled enquiry cannot be assigned.",
    });
  }

  const eligibility = await getEligibleVendors(enquiry, vendorIds);

  if (eligibility.error) {
    return res.status(eligibility.status).json({
      success: false,
      message: eligibility.error,
    });
  }

  const session = await mongoose.startSession();
  let assignments = [];

  try {
    await session.withTransaction(async () => {
      const existingAssignments = await LeadAssignment.find({
        enquiryId: enquiry._id,
        vendorId: { $in: vendorIds },
      })
        .session(session)
        .select("vendorId")
        .lean();

      if (existingAssignments.length > 0) {
        const error = new Error(
          "One or more vendors are already assigned to this lead.",
        );

        error.statusCode = 409;
        error.duplicateVendorIds = existingAssignments.map((item) =>
          String(item.vendorId),
        );

        throw error;
      }

      assignments = await LeadAssignment.insertMany(
        vendorIds.map((vendorId) => ({
          enquiryId: enquiry._id,
          vendorId,
          assignedBy: req.user.userId,
          notes: typeof notes === "string" ? notes.trim() : "",
        })),
        {
          ordered: true,
          session,
        },
      );
    });
  } finally {
    await session.endSession();
  }

  return res.status(201).json({
    success: true,
    message:
      assignments.length === 1
        ? "Vendor assigned to lead successfully."
        : "Vendors assigned to lead successfully.",
    count: assignments.length,
    data: assignments,
  });
}

// POST /api/admin/leads/:id/assign
async function assignLeadToVendor(req, res, next) {
  try {
    const body = req.body || {};
    const allowedFields = ["vendorId", "notes"];

    if (Object.keys(body).some((key) => !allowedFields.includes(key))) {
      return res.status(400).json({
        success: false,
        message: "Only vendorId and notes are allowed.",
      });
    }

    return await createAssignments(req, res, [body.vendorId], body.notes);
  } catch (error) {
    if (error.code === 11000 || error.statusCode === 409) {
      return res.status(409).json({
        success: false,
        message: error.message || "This vendor is already assigned to the lead.",
        ...(error.duplicateVendorIds && {
          duplicateVendorIds: error.duplicateVendorIds,
        }),
      });
    }

    return next(error);
  }
}

// POST /api/admin/leads/:id/bulk-assign
async function bulkAssignLead(req, res, next) {
  try {
    const body = req.body || {};
    const allowedFields = ["vendorIds", "notes"];

    if (Object.keys(body).some((key) => !allowedFields.includes(key))) {
      return res.status(400).json({
        success: false,
        message: "Only vendorIds and notes are allowed.",
      });
    }

    return await createAssignments(req, res, body.vendorIds, body.notes);
  } catch (error) {
    if (error.code === 11000 || error.statusCode === 409) {
      return res.status(409).json({
        success: false,
        message:
          error.message || "One or more vendors are already assigned to the lead.",
        ...(error.duplicateVendorIds && {
          duplicateVendorIds: error.duplicateVendorIds,
        }),
      });
    }

    return next(error);
  }
}

// GET /api/admin/leads/:id/assignments
async function getLeadAssignmentHistory(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    const enquiryExists = await Enquiry.exists({ _id: id });

    if (!enquiryExists) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    const assignments = await LeadAssignment.find({
      enquiryId: id,
    })
      .select("-__v")
      .populate("vendorId", "businessName publicVendorId location.city")
      .populate("assignedBy", "fullName")
      .sort({ assignedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  assignLeadToVendor,
  bulkAssignLead,
  getLeadAssignmentHistory,
};
