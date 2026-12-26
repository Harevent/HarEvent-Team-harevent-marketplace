<<<<<<< HEAD
const mongoose = require("mongoose");
const Vendor = require("../models/Vendor");
const VendorProfileChange = require("../models/VendorProfileChange");
const cloudinary = require("../config/cloudinary");
const User = require("../models/User");
const VendorOnboarding = require("../models/VendorOnboarding");
// GET: List pending vendor profile-change requests.
async function getPendingVendorProfileChanges(req, res, next) {
  try {
    const { page = 1, limit = 10 } = req.query;
=======
const User = require("../models/User");
const Category = require("../models/Category");
const VendorService = require("../models/VendorService");
const EventType = require("../models/EventType");
const cloudinary = require("../config/cloudinary");
const mongoose = require("mongoose");
const Vendor = require("../models/Vendor");
const SubscriptionPlan = require("../models/SubscriptionPlan");
const VendorSubscription = require("../models/VendorSubscription");
const VendorOnboarding = require("../models/VendorOnboarding");
const VendorPackage = require("../models/VendorPackage");
const { Readable } = require("stream");
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeCsvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);

  if (/^[\s]*[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

function createCsv(headers, rows) {
  return [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ].join("\r\n");
}

function buildVendorFilter(query) {
  const {
    status = "pending",
    search,
    city,
    state,
    categoryId,
    eventTypeId,
    isActive,
    isSuspended,
  } = query;

  if (!["pending", "approved", "rejected", "all"].includes(status)) {
    return { error: "Invalid vendor status." };
  }

  if (
    (categoryId && !mongoose.isValidObjectId(categoryId)) ||
    (eventTypeId && !mongoose.isValidObjectId(eventTypeId))
  ) {
    return { error: "Invalid category ID or event type ID." };
  }

  if (isActive !== undefined && !["true", "false"].includes(isActive)) {
    return { error: "isActive must be true or false." };
  }

  if (isSuspended !== undefined && !["true", "false"].includes(isSuspended)) {
    return { error: "isSuspended must be true or false." };
  }

  const filter = { deletedAt: null };

  if (status !== "all") {
    filter.approvalStatus = status;
  }

  if (search && search.trim()) {
    const searchRegex = {
      $regex: escapeRegex(search.trim()),
      $options: "i",
    };

    filter.$or = [
      { businessName: searchRegex },
      { publicVendorId: searchRegex },
    ];
  }

  if (city && city.trim()) {
    filter["location.city"] = {
      $regex: escapeRegex(city.trim()),
      $options: "i",
    };
  }

  if (state && state.trim()) {
    filter["location.state"] = {
      $regex: escapeRegex(state.trim()),
      $options: "i",
    };
  }

  if (categoryId) filter.categoryIds = categoryId;
  if (eventTypeId) filter.eventTypeIds = eventTypeId;

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  if (isSuspended !== undefined) {
    filter.isSuspended = isSuspended === "true";
  }

  return { filter };
}

// GET /api/admin/vendors

async function getVendorApplications(req, res, next) {
  try {
    const {
      status = "pending",
      search,
      city,
      state,
      categoryId,
      page = 1,
      limit = 10,
    } = req.query;
>>>>>>> origin/deployment

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters.",
      });
    }

<<<<<<< HEAD
    const filter = { status: "pending" };
    const skip = (pageNumber - 1) * limitNumber;

    const [requests, total] = await Promise.all([
      VendorProfileChange.find(filter)
        .select("-__v")
        .populate("userId", "fullName phoneNumber email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      VendorProfileChange.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: requests.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: requests,
    });
  } catch (error) {
    return next(error);
  }
}

// GET: List vendor applications.

async function getVendorApplications(req, res, next) {
  try {
    const { status = "pending", page = 1, limit = 10 } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !["pending", "approved", "rejected"].includes(status) ||
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status or pagination parameters.",
      });
    }

    const filter = {
      approvalStatus: status,
      deletedAt: null,
    };

    const skip = (pageNumber - 1) * limitNumber;

    const [vendors, total] = await Promise.all([
      Vendor.find(filter)
        .select("-__v")
        .populate("userId", "fullName phoneNumber email")
        .sort({ createdAt: -1 })
=======
    if (!["pending", "approved", "rejected", "all"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    if (categoryId && !mongoose.isValidObjectId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const filter = {};

    if (status === "pending") {
      filter.status = { $in: ["pending", "under_review"] };
    } else if (status !== "all") {
      filter.status = status;
    } else {
      filter.status = {
        $in: ["pending", "under_review", "approved", "rejected", "completed"],
      };
    }

    if (search?.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [{ businessName: searchRegex }, { ownerName: searchRegex }];
    }

    if (city?.trim()) {
      filter.city = {
        $regex: escapeRegex(city.trim()),
        $options: "i",
      };
    }

    if (state?.trim()) {
      filter.state = {
        $regex: escapeRegex(state.trim()),
        $options: "i",
      };
    }

    if (categoryId) {
      filter.primaryCategoryId = categoryId;
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [applications, total] = await Promise.all([
      VendorOnboarding.find(filter)
        .select("-__v")
        .populate(
          "userId",
          "fullName phoneNumber email vendorId isPhoneVerified",
        )
        .populate("primaryCategoryId", "name slug")
        .populate("subcategoryIds", "name slug")
        .sort({ submittedAt: -1, createdAt: -1 })
>>>>>>> origin/deployment
        .skip(skip)
        .limit(limitNumber)
        .lean(),

<<<<<<< HEAD
      Vendor.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: vendors.length,
=======
      VendorOnboarding.countDocuments(filter),
    ]);

    // Fetch actual packages for the applications on this page.
    const userIds = applications
      .map((application) => application.userId?._id)
      .filter(Boolean)
      .map(String);

    const allPackages = userIds.length
      ? await VendorPackage.find({
          userId: { $in: userIds },
        })
          .select("-__v")
          .lean()
      : [];

    const packagesByUserId = new Map();

    allPackages.forEach((vendorPackage) => {
      const userId = String(vendorPackage.userId);

      if (!packagesByUserId.has(userId)) {
        packagesByUserId.set(userId, []);
      }

      packagesByUserId.get(userId).push(vendorPackage);
    });

    // Attach actual package records to each application.
    applications.forEach((application) => {
      const userId = String(application.userId?._id || "");
      const packages = packagesByUserId.get(userId) || [];

      application.packages = packages;
      application.packagesCount = packages.length;
    });

    // Fetch actual vendor records linked to these onboarding applications.
    const vendorRecords = userIds.length
      ? await Vendor.find({
          userId: { $in: userIds },
          deletedAt: null,
        })
          .select("_id userId")
          .lean()
      : [];

    const vendorIds = vendorRecords.map((vendor) => vendor._id);

    const vendorsByUserId = new Map();

    vendorRecords.forEach((vendor) => {
      vendorsByUserId.set(String(vendor.userId), vendor);
    });

    // Fetch active subscriptions and populate their actual plan.
    const activeSubscriptions = vendorIds.length
      ? await VendorSubscription.find({
          vendorId: { $in: vendorIds },
          status: "active",
        })
          .populate("planId", "name slug priceAmount currency billingPeriod")
          .sort({ createdAt: -1 })
          .lean()
      : [];

    const subscriptionsByVendorId = new Map();

    activeSubscriptions.forEach((subscription) => {
      subscriptionsByVendorId.set(String(subscription.vendorId), subscription);
    });

    // Attach actual vendor subscription information to applications.
    applications.forEach((application) => {
      const userId = String(application.userId?._id || "");

      const vendor = vendorsByUserId.get(userId);

      const subscription = vendor
        ? subscriptionsByVendorId.get(String(vendor._id))
        : null;

      application.plan = subscription?.planId?.name || "BASIC";

      application.subscription = subscription
        ? {
            status: subscription.status,
            plan: subscription.planId,
            finalAmount: subscription.finalAmount,
            currency: subscription.planId?.currency || "INR",
            startsAt: subscription.startsAt,
            expiresAt: subscription.expiresAt,
          }
        : null;
    });
    return res.status(200).json({
      success: true,
      count: applications.length,

>>>>>>> origin/deployment
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
<<<<<<< HEAD
      data: vendors,
=======
      data: applications,
>>>>>>> origin/deployment
    });
  } catch (error) {
    return next(error);
  }
}

<<<<<<< HEAD
// GET: View one vendor application.
=======
// GET /api/admin/vendors/export
async function exportVendorsCsv(req, res, next) {
  try {
    const result = buildVendorFilter(req.query);

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    const vendors = await Vendor.find(result.filter)
      .select("-__v")
      .populate("userId", "fullName phoneNumber email vendorId")
      .sort({ createdAt: -1 })
      .lean();

    const headers = [
      "Vendor ID",
      "Business Name",
      "Contact Name",
      "Phone Number",
      "Email",
      "City",
      "State",
      "Approval Status",
      "Active",
      "Suspended",
      "Suspension Reason",
      "Registration Date",
    ];

    const rows = vendors.map((vendor) => [
      vendor.publicVendorId,
      vendor.businessName,
      vendor.userId?.fullName,
      vendor.userId?.phoneNumber,
      vendor.userId?.email,
      vendor.location?.city,
      vendor.location?.state,
      vendor.approvalStatus,
      vendor.isActive ? "Yes" : "No",
      vendor.isSuspended ? "Yes" : "No",
      vendor.suspensionReason,
      vendor.createdAt ? new Date(vendor.createdAt).toISOString() : "",
    ]);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="vendors-export.csv"',
    );

    return res.status(200).send("\uFEFF" + createCsv(headers, rows));
  } catch (error) {
    return next(error);
  }
}

// GET /api/admin/vendors/:id

>>>>>>> origin/deployment
async function getVendorApplicationById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
<<<<<<< HEAD
        message: "Invalid vendor ID.",
      });
    }

    const vendor = await Vendor.findOne({
      _id: id,
      deletedAt: null,
    })
      .select("-__v")
      .populate("userId", "fullName phoneNumber email")
      .populate("categoryIds", "name slug")
      .populate("eventTypeIds", "name slug")
      .populate("reviewedBy", "fullName")
      .lean();

    if (!vendor) {
=======
        message: "Invalid vendor application ID.",
      });
    }

    const application = await VendorOnboarding.findById(id)
      .select("-__v")
      .populate("userId", "fullName phoneNumber email isPhoneVerified")
      .populate("primaryCategoryId", "name slug")
      .populate("subcategoryIds", "name slug")
      .lean();

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }
    console.log("ADMIN VENDOR DOCUMENT DATA:", {
      applicationId: application._id,
      documents: application.documents,
      brochures: application.brochures,
    });
    return res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/admin/vendors/:id/approve
async function approveVendor(req, res, next) {
  let session;

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor application ID.",
      });
    }

    session = await mongoose.startSession();

    let approvedVendor;
    let subscription;

    await session.withTransaction(async () => {
      const onboarding = await VendorOnboarding.findOne({
        _id: id,
        status: { $in: ["pending", "under_review"] },
      }).session(session);

      if (!onboarding) {
        throw new Error("APPLICATION_NOT_PENDING");
      }

      const user = await User.findOne({
        _id: onboarding.userId,
        role: "vendor",
        accountStatus: "active",
      }).session(session);

      if (!user || !user.vendorId) {
        throw new Error("INVALID_VENDOR_USER");
      }

      const existingVendor = await Vendor.findOne({
        $or: [{ userId: user._id }, { publicVendorId: user.vendorId }],
      }).session(session);

      if (existingVendor) {
        throw new Error("VENDOR_ALREADY_EXISTS");
      }

      // Validate required onboarding information.
      if (
        !onboarding.businessName?.trim() ||
        !onboarding.addressLine?.trim() ||
        !onboarding.city?.trim() ||
        !(onboarding.contactPhone || user.phoneNumber)?.trim()
      ) {
        throw new Error("INCOMPLETE_VENDOR_INFORMATION");
      }

      if (!onboarding.profilePhoto?.publicId) {
        throw new Error("PROFILE_PHOTO_MISSING");
      }

      if (!onboarding.documents?.pan?.publicId) {
        throw new Error("PAN_DOCUMENT_MISSING");
      }

      if (onboarding.documents.pan.status !== "approved") {
        throw new Error("PAN_DOCUMENT_NOT_APPROVED");
      }

      // Validate primary category.
      const primaryCategory = await Category.findOne({
        _id: onboarding.primaryCategoryId,
        parentId: null,
        isActive: true,
      }).session(session);

      if (!primaryCategory) {
        throw new Error("INVALID_PRIMARY_CATEGORY");
      }

      // Validate subcategories.
      const subcategoryIds = onboarding.subcategoryIds || [];

      if (!subcategoryIds.length) {
        throw new Error("SUBCATEGORY_MISSING");
      }

      const validSubcategories = await Category.find({
        _id: { $in: subcategoryIds },
        parentId: primaryCategory._id,
        isActive: true,
      }).session(session);

      if (validSubcategories.length !== subcategoryIds.length) {
        throw new Error("INVALID_SUBCATEGORIES");
      }

      // Fetch compatible event types.
      const eventTypes = await EventType.find({
        vendorCategoryIds: primaryCategory._id,
        isActive: true,
      })
        .select("_id")
        .session(session);

      if (!eventTypes.length) {
        throw new Error("EVENT_TYPES_NOT_CONFIGURED");
      }

      // Validate selected vendor services.
      const selectedServiceIds = (onboarding.services || [])
        .filter(
          (service) =>
            service.showOnCustomerPage === true && service.isCustom !== true,
        )
        .map((service) => service.id);

      if (
        selectedServiceIds.some(
          (serviceId) => !mongoose.isValidObjectId(serviceId),
        )
      ) {
        throw new Error("INVALID_SERVICE_IDS");
      }

      const selectedServices = selectedServiceIds.length
        ? await VendorService.find({
            _id: { $in: selectedServiceIds },
            categoryId: primaryCategory._id,
            isActive: true,
          })
            .select("_id")
            .session(session)
        : [];

      if (
        selectedServices.length !== new Set(selectedServiceIds.map(String)).size
      ) {
        throw new Error("INVALID_VENDOR_SERVICES");
      }

      const customServices = (onboarding.services || [])
        .filter((service) => service.isCustom === true)
        .map((service) => ({
          name: service.name,
          showOnCustomerPage: service.showOnCustomerPage,
        }))
        .filter((service) => service.name?.trim().length >= 3);

      const prepareDocument = (document) => ({
        publicId: document?.publicId || "",
        secureUrl: document?.secureUrl || "",
        originalName: document?.originalName || "",
        uploadedAt: document?.uploadedAt || null,
        status:
          document?.status ||
          (document?.publicId ? "pending" : "not_submitted"),
        rejectionReason: document?.rejectionReason || "",
        reviewedAt: document?.reviewedAt || null,
      });

      const approvedAt = new Date();

      // Create permanent Vendor only after admin approval.
      const vendorData = {
        userId: user._id,
        publicVendorId: user.vendorId,

        businessName: onboarding.businessName,
        description: onboarding.description || "",

        categoryIds: [primaryCategory._id],

        selectedCategories: [
          {
            categoryId: primaryCategory._id,
            serviceIds: subcategoryIds,
          },
        ],

        selectedVendorServiceIds: selectedServices.map(
          (service) => service._id,
        ),

        customServices,

        eventTypeIds: eventTypes.map((event) => event._id),

        contactPhone: onboarding.contactPhone || user.phoneNumber,
        contactEmail: onboarding.contactEmail || user.email,

        whatsapp: onboarding.whatsapp || "",
        website: onboarding.website || "",
        instagram: onboarding.instagram || "",
        facebook: onboarding.facebook || "",

        district: onboarding.district || "",
        pincode: onboarding.pincode || "",
        experienceYears: String(onboarding.experienceYears || 0),

        location: {
          address: onboarding.addressLine,
          city: onboarding.city,
          state: onboarding.state || "",
          country: "India",
        },

        serviceAreas: onboarding.serviceCities || [],

        profilePhoto: {
          publicId: onboarding.profilePhoto.publicId,
          secureUrl: onboarding.profilePhoto.secureUrl || "",
        },

        documents: {
          pan: prepareDocument(onboarding.documents.pan),
          gst: prepareDocument(onboarding.documents.gst),
          businessLicense: prepareDocument(
            onboarding.documents.businessLicense,
          ),
        },

        portfolioMedia: onboarding.portfolioMedia || [],
        brochures: onboarding.brochures || [],

        startingPrice: onboarding.startingPrice ?? undefined,
        currency: "INR",

        approvalStatus: "approved",
        isActive: true,
        deletedAt: null,
        reviewedBy: null,
        reviewedAt: approvedAt,
      };

      const [vendor] = await Vendor.create([vendorData], {
        session,
      });

      // Activate BASIC subscription.
      const basicPlan = await SubscriptionPlan.findOne({
        name: "BASIC",
        isActive: true,
      }).session(session);

      if (!basicPlan) {
        throw new Error("BASIC_PLAN_NOT_CONFIGURED");
      }

      const expiresAt = new Date(approvedAt);
      expiresAt.setUTCFullYear(expiresAt.getUTCFullYear() + 1);

      const priceBreakdown = vendor.categoryIds.map((categoryId) => ({
        categoryId,
        amount: 0,
        currency: basicPlan.currency || "INR",
      }));

      const [createdSubscription] = await VendorSubscription.create(
        [
          {
            vendorId: vendor._id,
            planId: basicPlan._id,
            selectedCategoryIds: vendor.categoryIds,
            priceBreakdown,
            finalAmount: 0,
            status: "active",
            startsAt: approvedAt,
            expiresAt,
          },
        ],
        { session },
      );

      // Mark onboarding application as approved.
      onboarding.status = "approved";
      onboarding.rejectionReason = "";
      await onboarding.save({ session });

      approvedVendor = vendor;
      subscription = createdSubscription;
    });

    return res.status(200).json({
      success: true,
      message: "Vendor approved and BASIC subscription activated successfully.",
      data: {
        vendor: approvedVendor,
        subscription,
      },
    });
  } catch (error) {
    const errors = {
      APPLICATION_NOT_PENDING: [
        409,
        "Application not found or has already been reviewed.",
      ],
      INVALID_VENDOR_USER: [409, "Vendor user account is invalid or inactive."],
      VENDOR_ALREADY_EXISTS: [
        409,
        "A Vendor record already exists for this user.",
      ],
      INCOMPLETE_VENDOR_INFORMATION: [400, "Vendor information is incomplete."],
      PROFILE_PHOTO_MISSING: [400, "Vendor profile photo is missing."],
      PAN_DOCUMENT_MISSING: [400, "PAN document is missing."],
      PAN_DOCUMENT_NOT_APPROVED: [400, "PAN document must be approved first."],
      INVALID_PRIMARY_CATEGORY: [
        400,
        "Primary category is invalid or inactive.",
      ],
      SUBCATEGORY_MISSING: [400, "At least one subcategory is required."],
      INVALID_SUBCATEGORIES: [400, "One or more subcategories are invalid."],
      EVENT_TYPES_NOT_CONFIGURED: [
        400,
        "No compatible active event types found.",
      ],
      INVALID_SERVICE_IDS: [400, "One or more service IDs are invalid."],
      INVALID_VENDOR_SERVICES: [
        400,
        "One or more selected services are invalid or inactive.",
      ],
      BASIC_PLAN_NOT_CONFIGURED: [
        409,
        "Active BASIC subscription plan is not configured.",
      ],
    };

    const knownError = errors[error.message];

    if (knownError) {
      return res.status(knownError[0]).json({
        success: false,
        message: knownError[1],
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A duplicate vendor or subscription record already exists.",
      });
    }

    return next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

// PATCH /api/admin/vendors/:id/reject
async function rejectVendor(req, res, next) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor application ID.",
      });
    }

    const application = await VendorOnboarding.findById(id);

    if (!application) {
>>>>>>> origin/deployment
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

<<<<<<< HEAD
    return res.status(200).json({
      success: true,
      data: vendor,
=======
    if (!["pending", "under_review"].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can be rejected.",
      });
    }

    application.status = "rejected";
    application.rejectionReason = reason.trim();

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Vendor application rejected successfully.",
      data: application,
>>>>>>> origin/deployment
    });
  } catch (error) {
    return next(error);
  }
}
<<<<<<< HEAD

// PATCH: Approve a pending vendor application.
async function approveVendor(req, res, next) {
  try {
    const { id } = req.params;
=======
// PATCH /api/admin/vendors/:id/request-changes
async function requestVendorChanges(req, res, next) {
  try {
    const { id } = req.params;
    const { note, requestedFields } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor application ID.",
      });
    }

    if (typeof note !== "string" || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: "Change request note is required.",
      });
    }

    if (
      !Array.isArray(requestedFields) ||
      requestedFields.length === 0 ||
      requestedFields.some(
        (field) => typeof field !== "string" || !field.trim(),
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please specify at least one field that needs changes.",
      });
    }

    const application = await VendorOnboarding.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

    if (!["pending", "under_review"].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can receive change requests.",
      });
    }

    application.status = "under_review";
    application.requestChangesNote = note.trim();
    application.requestedFields = [
      ...new Set(requestedFields.map((field) => field.trim())),
    ];
    application.rejectionReason = "";

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Vendor change request submitted successfully.",
      data: application,
    });
  } catch (error) {
    return next(error);
  }
}
// PATCH /api/admin/vendors/:id/activation
async function updateVendorActivationStatus(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body || {};
>>>>>>> origin/deployment

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

<<<<<<< HEAD
    const vendor = await Vendor.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "pending",
=======
    if (Object.keys(body).length !== 1 || typeof body.isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Only isActive with a boolean value is allowed.",
      });
    }

    const vendor = await Vendor.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "approved",
>>>>>>> origin/deployment
        deletedAt: null,
      },
      {
        $set: {
<<<<<<< HEAD
          approvalStatus: "approved",
          isActive: true,
          rejectionReason: null,
          reviewedBy: req.user.userId,
          reviewedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
=======
          isActive: body.isActive,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!vendor) {
      const exists = await Vendor.findOne({
        _id: id,
        deletedAt: null,
      })
        .select("approvalStatus")
        .lean();

      if (!exists) {
        return res.status(404).json({
          success: false,
          message: "Vendor not found.",
        });
      }

      return res.status(409).json({
        success: false,
        message: "Only approved vendors can be activated or deactivated.",
      });
    }

    return res.status(200).json({
      success: true,
      message: body.isActive
        ? "Vendor activated successfully."
        : "Vendor deactivated successfully.",
      data: vendor,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/admin/vendors/:id/suspend
async function suspendVendor(req, res, next) {
  try {
    const { id } = req.params;
    const reason =
      typeof req.body?.reason === "string" ? req.body.reason.trim() : "";

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: "Suspension reason is required.",
      });
    }

    const vendor = await Vendor.findOneAndUpdate(
      {
        _id: id,
        deletedAt: null,
        approvalStatus: "approved",
        isSuspended: { $ne: true },
      },
      {
        $set: {
          isSuspended: true,
          suspensionReason: reason,
          suspendedAt: new Date(),
          suspendedBy: req.user.userId,
          reactivatedAt: null,
          reactivatedBy: null,
        },
      },
      {
        new: true,
>>>>>>> origin/deployment
        runValidators: true,
      },
    );

    if (!vendor) {
      const exists = await Vendor.exists({
        _id: id,
        deletedAt: null,
      });

      return res.status(exists ? 409 : 404).json({
        success: false,
        message: exists
<<<<<<< HEAD
          ? "Vendor application has already been reviewed."
          : "Vendor application not found.",
=======
          ? "Vendor is not eligible for suspension or is already suspended."
          : "Vendor not found.",
>>>>>>> origin/deployment
      });
    }

    return res.status(200).json({
      success: true,
<<<<<<< HEAD
      message: "Vendor approved successfully.",
      data: vendor,
=======
      message: "Vendor suspended successfully.",
      data: {
        vendorId: vendor._id,
        publicVendorId: vendor.publicVendorId,
        isSuspended: vendor.isSuspended,
        suspensionReason: vendor.suspensionReason,
        suspendedAt: vendor.suspendedAt,
        suspendedBy: vendor.suspendedBy,
      },
>>>>>>> origin/deployment
    });
  } catch (error) {
    return next(error);
  }
}

<<<<<<< HEAD
// ADMIN: Approve a vendor's pending profile changes.
async function approveVendorProfileChange(req, res, next) {
  let oldProfilePhotoId = null;

=======
// PATCH /api/admin/vendors/:id/reactivate
async function reactivateVendor(req, res, next) {
>>>>>>> origin/deployment
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
<<<<<<< HEAD
        message: "Invalid profile-change request ID.",
      });
    }

    const profileChange = await VendorProfileChange.findOne({
      _id: id,
      status: "pending",
    });

    if (!profileChange) {
      return res.status(404).json({
        success: false,
        message: "Pending profile-change request not found.",
      });
    }

    const vendor = await Vendor.findOne({
      userId: profileChange.userId,
      deletedAt: null,
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const changes = profileChange.changes.toObject
      ? profileChange.changes.toObject()
      : profileChange.changes;

    const user = await User.findById(profileChange.userId);
    const onboarding = await VendorOnboarding.findOne({
      userId: profileChange.userId,
    });

    if (changes.businessName !== undefined) {
      vendor.businessName = changes.businessName;
      if (onboarding) onboarding.businessName = changes.businessName;
    }

    if (changes.description !== undefined) {
      vendor.description = changes.description;
    }

    if (changes.mobile !== undefined) {
      vendor.contactPhone = changes.mobile;
    }

    if (changes.whatsapp !== undefined) {
      vendor.whatsapp = changes.whatsapp;
    }

    if (changes.email !== undefined) {
      vendor.contactEmail = changes.email;
    }

    if (changes.addressLine !== undefined) {
      vendor.location.address = changes.addressLine;
    }

    if (changes.addressCity !== undefined) {
      vendor.location.city = changes.addressCity;
    }

    if (changes.state !== undefined) {
      vendor.location.state = changes.state;
    }

    if (changes.district !== undefined) {
      vendor.district = changes.district;
    }

    if (changes.pincode !== undefined) {
      vendor.pincode = changes.pincode;
    }

    if (changes.cities !== undefined) {
      vendor.serviceAreas = changes.cities;
      if (onboarding) onboarding.serviceCities = changes.cities;
    }

    if (changes.startingPrice !== undefined) {
      vendor.startingPrice = changes.startingPrice;
    }

    if (changes.experienceYears !== undefined) {
      vendor.experienceYears = changes.experienceYears;
    }

    if (changes.website !== undefined) {
      vendor.website = changes.website;
    }

    if (changes.instagram !== undefined) {
      vendor.instagram = changes.instagram;
    }

    if (changes.facebook !== undefined) {
      vendor.facebook = changes.facebook;
    }

    if (changes.category !== undefined && onboarding) {
      onboarding.serviceCategory = changes.category;
    }

    if (changes.typicalResponseTime !== undefined && onboarding) {
      onboarding.typicalResponseTime = changes.typicalResponseTime;
    }

    if (changes.ownerName !== undefined && user) {
      user.fullName = changes.ownerName;
    }

    if (changes.profilePhoto?.publicId) {
      oldProfilePhotoId = vendor.profilePhoto?.publicId || null;

      vendor.profilePhoto = {
        publicId: changes.profilePhoto.publicId,
        secureUrl: changes.profilePhoto.secureUrl,
      };
    }

    profileChange.status = "approved";
    profileChange.reviewedBy = req.user.userId;
    profileChange.reviewedAt = new Date();
    profileChange.rejectionReason = "";

    // Save all affected records.
    await Promise.all([
      vendor.save(),
      profileChange.save(),
      ...(user ? [user.save()] : []),
      ...(onboarding ? [onboarding.save()] : []),
    ]);

    // Delete the previous approved photo only after database saves succeed.
    if (
      oldProfilePhotoId &&
      oldProfilePhotoId !== vendor.profilePhoto?.publicId
    ) {
      await cloudinary.uploader.destroy(oldProfilePhotoId, {
        resource_type: "image",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor profile changes approved successfully.",
      data: {
        requestId: profileChange._id,
        status: profileChange.status,
        vendorId: vendor._id,
=======
        message: "Invalid vendor ID.",
      });
    }

    const vendor = await Vendor.findOneAndUpdate(
      {
        _id: id,
        deletedAt: null,
        approvalStatus: "approved",
        isSuspended: true,
      },
      {
        $set: {
          isSuspended: false,
          suspensionReason: null,
          reactivatedAt: new Date(),
          reactivatedBy: req.user.userId,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!vendor) {
      const exists = await Vendor.exists({
        _id: id,
        deletedAt: null,
      });

      return res.status(exists ? 409 : 404).json({
        success: false,
        message: exists
          ? "Vendor is not currently suspended or is not approved."
          : "Vendor not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor reactivated successfully.",
      data: {
        vendorId: vendor._id,
        publicVendorId: vendor.publicVendorId,
        isSuspended: vendor.isSuspended,
        reactivatedAt: vendor.reactivatedAt,
        reactivatedBy: vendor.reactivatedBy,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/admin/vendors/dashboard/stats
async function getVendorDashboardStats(req, res, next) {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const baseFilter = { deletedAt: null };

    const [
      totalVendors,
      pendingVendors,
      approvedVendors,
      rejectedVendors,
      activeVendors,
      inactiveVendors,
      suspendedVendors,
      newVendors,
    ] = await Promise.all([
      Vendor.countDocuments(baseFilter),

      Vendor.countDocuments({
        ...baseFilter,
        approvalStatus: "pending",
      }),

      Vendor.countDocuments({
        ...baseFilter,
        approvalStatus: "approved",
      }),

      Vendor.countDocuments({
        ...baseFilter,
        approvalStatus: "rejected",
      }),

      Vendor.countDocuments({
        ...baseFilter,
        approvalStatus: "approved",
        isActive: true,
        isSuspended: { $ne: true },
      }),

      Vendor.countDocuments({
        ...baseFilter,
        approvalStatus: "approved",
        isActive: false,
        isSuspended: { $ne: true },
      }),

      Vendor.countDocuments({
        ...baseFilter,
        approvalStatus: "approved",
        isSuspended: true,
      }),

      Vendor.countDocuments({
        ...baseFilter,
        createdAt: {
          $gte: thirtyDaysAgo,
          $lte: now,
        },
      }),
    ]);

    const freeVendors = await VendorSubscription.countDocuments({
      status: "active",
      finalAmount: 0,
    });

    return res.status(200).json({
      success: true,
      message: "Vendor dashboard statistics fetched successfully.",
      data: {
        totalVendors,
        pendingVendors,
        approvedVendors,
        rejectedVendors,
        activeVendors,
        inactiveVendors,
        suspendedVendors,
        newVendors,
        newVendorsPeriod: "Last 30 days",
        freeVendors,
        paidVendors: null,
        paidVendorCountAvailable: false,
>>>>>>> origin/deployment
      },
    });
  } catch (error) {
    return next(error);
  }
}

<<<<<<< HEAD
// PATCH: Reject a pending vendor application.
async function rejectVendor(req, res, next) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    if (typeof rejectionReason !== "string" || !rejectionReason.trim()) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required.",
      });
    }

    const vendor = await Vendor.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "pending",
        deletedAt: null,
      },
      {
        $set: {
          approvalStatus: "rejected",
          isActive: false,
          rejectionReason: rejectionReason.trim(),
          reviewedBy: req.user.userId,
          reviewedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!vendor) {
      const exists = await Vendor.exists({
        _id: id,
        deletedAt: null,
      });

      return res.status(exists ? 409 : 404).json({
        success: false,
        message: exists
          ? "Vendor application has already been reviewed."
          : "Vendor application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor rejected successfully.",
      data: vendor,
=======
// GET /api/admin/vendors/location-stats
async function getVendorLocationStats(req, res, next) {
  try {
    const now = new Date();

    const locations = await Vendor.aggregate([
      {
        $match: {
          deletedAt: null,
        },
      },
      {
        $set: {
          cityName: {
            $trim: {
              input: { $ifNull: ["$location.city", ""] },
            },
          },
          stateName: {
            $trim: {
              input: { $ifNull: ["$location.state", ""] },
            },
          },
        },
      },
      {
        $set: {
          cityName: {
            $cond: [{ $eq: ["$cityName", ""] }, "Unknown", "$cityName"],
          },
          stateName: {
            $cond: [{ $eq: ["$stateName", ""] }, "Unknown", "$stateName"],
          },
        },
      },
      {
        $lookup: {
          from: VendorSubscription.collection.name,
          let: { vendorId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$vendorId", "$$vendorId"] },
              },
            },
            { $sort: { createdAt: -1 } },
            { $limit: 1 },
            {
              $project: {
                status: 1,
                expiresAt: 1,
                finalAmount: 1,
                paymentStatus: 1,
              },
            },
          ],
          as: "latestSubscription",
        },
      },
      {
        $set: {
          latestSubscription: {
            $arrayElemAt: ["$latestSubscription", 0],
          },
        },
      },
      {
        $set: {
          hasConfirmedPaidSubscription: {
            $and: [
              { $eq: ["$latestSubscription.status", "active"] },
              { $gt: ["$latestSubscription.expiresAt", now] },
              { $gt: ["$latestSubscription.finalAmount", 0] },
              { $eq: ["$latestSubscription.paymentStatus", "confirmed"] },
            ],
          },
          hasExpiredSubscription: {
            $or: [
              { $eq: ["$latestSubscription.status", "expired"] },
              {
                $and: [
                  { $eq: ["$latestSubscription.status", "active"] },
                  { $lte: ["$latestSubscription.expiresAt", now] },
                ],
              },
            ],
          },
        },
      },
      {
        $group: {
          _id: {
            city: "$cityName",
            state: "$stateName",
          },
          totalRegisteredVendors: { $sum: 1 },
          activeVendors: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$approvalStatus", "approved"] },
                    { $eq: ["$isActive", true] },
                    { $ne: ["$isSuspended", true] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          pendingApprovalVendors: {
            $sum: {
              $cond: [{ $eq: ["$approvalStatus", "pending"] }, 1, 0],
            },
          },
          suspendedVendors: {
            $sum: {
              $cond: [{ $eq: ["$isSuspended", true] }, 1, 0],
            },
          },
          paidVendors: {
            $sum: {
              $cond: ["$hasConfirmedPaidSubscription", 1, 0],
            },
          },
          expiredSubscriptionVendors: {
            $sum: {
              $cond: ["$hasExpiredSubscription", 1, 0],
            },
          },
        },
      },
      {
        $set: {
          freeVendors: {
            $subtract: ["$totalRegisteredVendors", "$paidVendors"],
          },
        },
      },
      {
        $project: {
          _id: 0,
          city: "$_id.city",
          state: "$_id.state",
          totalRegisteredVendors: 1,
          activeVendors: 1,
          pendingApprovalVendors: 1,
          suspendedVendors: 1,
          paidVendors: 1,
          freeVendors: 1,
          expiredSubscriptionVendors: 1,
        },
      },
      { $sort: { state: 1, city: 1 } },
    ]);

    const totals = locations.reduce(
      (result, location) => {
        result.totalRegisteredVendors += location.totalRegisteredVendors;
        result.activeVendors += location.activeVendors;
        result.pendingApprovalVendors += location.pendingApprovalVendors;
        result.suspendedVendors += location.suspendedVendors;
        result.paidVendors += location.paidVendors;
        result.freeVendors += location.freeVendors;
        result.expiredSubscriptionVendors +=
          location.expiredSubscriptionVendors;
        return result;
      },
      {
        totalRegisteredVendors: 0,
        activeVendors: 0,
        pendingApprovalVendors: 0,
        suspendedVendors: 0,
        paidVendors: 0,
        freeVendors: 0,
        expiredSubscriptionVendors: 0,
      },
    );

    return res.status(200).json({
      success: true,
      message: "City-wise vendor performance fetched successfully.",
      data: {
        ...totals,
        totalLocations: locations.length,
        locations,
        paidVendorCountAvailable: false,
      },
>>>>>>> origin/deployment
    });
  } catch (error) {
    return next(error);
  }
}
<<<<<<< HEAD
// ADMIN: Reject a vendor's pending profile changes.
async function rejectVendorProfileChange(req, res, next) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;
=======

// GET /api/admin/vendors/:id/documents/:documentType/view
async function viewVendorDocument(req, res, next) {
  try {
    const { id, documentType } = req.params;

    const allowedTypes = ["pan", "gst", "businessLicense"];
>>>>>>> origin/deployment

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
<<<<<<< HEAD
        message: "Invalid profile-change request ID.",
      });
    }

    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason.",
      });
    }

    const profileChange = await VendorProfileChange.findOne({
      _id: id,
      status: "pending",
    });

    if (!profileChange) {
      return res.status(404).json({
        success: false,
        message: "Pending profile-change request not found.",
      });
    }

    const pendingPhotoId = profileChange.changes?.profilePhoto?.publicId;

    profileChange.status = "rejected";
    profileChange.reviewedBy = req.user.userId;
    profileChange.reviewedAt = new Date();
    profileChange.rejectionReason = rejectionReason.trim();

    await profileChange.save();

    // Remove the unapproved replacement photo, if one was submitted.
    if (pendingPhotoId) {
      await cloudinary.uploader.destroy(pendingPhotoId, {
        resource_type: "image",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor profile changes rejected.",
      data: {
        requestId: profileChange._id,
        status: profileChange.status,
        rejectionReason: profileChange.rejectionReason,
=======
        message: "Invalid vendor application ID.",
      });
    }

    if (!allowedTypes.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document type.",
      });
    }

    const application = await VendorOnboarding.findById(id).lean();

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

    const document = application.documents?.[documentType];

    if (!document?.publicId) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const fileUrl = cloudinary.utils.private_download_url(
      document.publicId,
      "pdf",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 300,
      },
    );

    const response = await fetch(fileUrl);

    if (!response.ok || !response.body) {
      return res.status(502).json({
        success: false,
        message: "Unable to retrieve document from storage.",
      });
    }

    res.status(200);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(
        document.originalName || "document.pdf",
      )}"`,
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");

    Readable.fromWeb(response.body).pipe(res);
  } catch (error) {
    return next(error);
  }
}

// GET /api/admin/vendors/:id/brochures/:brochureId/view
async function viewVendorBrochure(req, res, next) {
  try {
    const { id, brochureId } = req.params;

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(brochureId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid application or brochure ID.",
      });
    }

    const application = await VendorOnboarding.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

    const brochure = application.brochures.id(brochureId);

    if (!brochure?.publicId) {
      return res.status(404).json({
        success: false,
        message: "Brochure not found.",
      });
    }

    const fileUrl = cloudinary.url(brochure.publicId, {
      resource_type: "raw",
      type: "upload",
      secure: true,
    });

    const response = await fetch(fileUrl);

    if (!response.ok || !response.body) {
      return res.status(502).json({
        success: false,
        message: "Unable to retrieve brochure from Cloudinary.",
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'inline; filename="brochure.pdf"');
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");

    Readable.fromWeb(response.body).pipe(res);
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/admin/vendors/:id/documents/:documentType/review
async function reviewVendorDocument(req, res, next) {
  try {
    const { id, documentType } = req.params;
    const { status, rejectionReason } = req.body;

    const allowedTypes = ["pan", "gst", "businessLicense"];

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor application ID.",
      });
    }

    if (!allowedTypes.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document type.",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected.",
      });
    }
    const reason =
      typeof rejectionReason === "string" ? rejectionReason.trim() : "";
    const application = await VendorOnboarding.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

    const document = application.documents?.[documentType];

    if (!document?.publicId) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    document.status = status;
    document.rejectionReason = status === "rejected" ? reason : "";
    document.reviewedAt = new Date();

    await application.save();

    return res.status(200).json({
      success: true,
      message: `Document ${status} successfully.`,
      data: {
        applicationId: application._id,
        documentType,
        status: document.status,
        rejectionReason: document.rejectionReason,
        reviewedAt: document.reviewedAt,
>>>>>>> origin/deployment
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getVendorApplications,
  getVendorApplicationById,
  approveVendor,
<<<<<<< HEAD
  rejectVendor,
  getPendingVendorProfileChanges,
  approveVendorProfileChange,
  rejectVendorProfileChange,
=======
  reviewVendorDocument,
  rejectVendor,
  suspendVendor,
  reactivateVendor,
  updateVendorActivationStatus,
  getVendorDashboardStats,
  getVendorLocationStats,
  exportVendorsCsv,
  viewVendorDocument,
  requestVendorChanges,
  viewVendorBrochure,
>>>>>>> origin/deployment
};
