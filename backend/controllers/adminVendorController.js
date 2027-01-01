const { sendTemplate } = require("../services/emailService");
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
const VendorProfileChange = require("../models/VendorProfileChange");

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

// GET /api/admin/vendors/registered

async function getAllRegisteredVendors(req, res, next) {
  try {
    const { page = 1, limit = 100 } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters.",
      });
    }

    const result = buildVendorFilter({
      ...req.query,
      status: req.query.status || "all",
    });

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [vendors, total] = await Promise.all([
      Vendor.find(result.filter)
        .select("-__v")
        .populate(
          "userId",
          "fullName phoneNumber email vendorId isPhoneVerified"
        )
        .populate("categoryIds", "name slug")
     .populate("selectedVendorServiceIds", "name slug")
        .populate("selectedCategories.categoryId", "name slug")
        .populate("selectedCategories.serviceIds", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      Vendor.countDocuments(result.filter),
    ]);

    // Fetch packages using vendor owner userId.
    const userIds = vendors
      .map((vendor) => vendor.userId?._id)
      .filter(Boolean)
      .map(String);

    const allPackages = userIds.length
      ? await VendorPackage.find({
          userId: { $in: userIds },
        })
          .select("-__v")
          .sort({ createdAt: -1 })
          .lean()
      : [];

    const packagesByUserId = new Map();

    allPackages.forEach((pkg) => {
      const userId = String(pkg.userId);

      if (!packagesByUserId.has(userId)) {
        packagesByUserId.set(userId, []);
      }

      packagesByUserId.get(userId).push(pkg);
    });

    // Fetch subscriptions for registered vendors.
    const vendorIds = vendors.map((vendor) => vendor._id);

    const subscriptions = vendorIds.length
      ? await VendorSubscription.find({
          vendorId: { $in: vendorIds },
        })
          .populate(
            "planId",
            "name slug priceAmount currency billingPeriod"
          )
          .sort({ createdAt: -1 })
          .lean()
      : [];

   

    const subscriptionByVendorId = new Map();

    subscriptions.forEach((subscription) => {
      const vendorId = String(subscription.vendorId);

      if (!subscriptionByVendorId.has(vendorId)) {
        subscriptionByVendorId.set(vendorId, subscription);
      }
    });
   

    // Build final vendor response.
    const data = vendors.map((vendor) => {
      const subscription = subscriptionByVendorId.get(
        String(vendor._id)
      );


const serviceTypes = [
  ...(vendor.selectedVendorServiceIds || []).map((service) =>
    typeof service === "object" ? service?.name || "" : ""
  ),

  ...(vendor.selectedCategories || []).flatMap((selected) =>
    (selected.serviceIds || []).map((service) =>
      typeof service === "object" ? service?.name || "" : ""
    )
  ),
].filter(Boolean);

const uniqueServiceTypes = [...new Set(serviceTypes)];


      return {
        ...vendor,

        packages:
          packagesByUserId.get(String(vendor.userId?._id)) || [],

        serviceType: uniqueServiceTypes.join(", "),

        plan: subscription?.planId?.name || "—",

        subscription: subscription
          ? {
              status: subscription.status,
              plan: subscription.planId,
              finalAmount: subscription.finalAmount,
              startsAt: subscription.startsAt,
              expiresAt: subscription.expiresAt,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      count: data.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data,
    });
  } catch (error) {
    console.error(
      "GET ALL REGISTERED VENDORS ERROR:",
      error.stack || error
    );
    return next(error);
  }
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
  filter.status = {
    $in: ["pending", "under_review", "resubmitted"],
  };
} else if (status !== "all") {
  filter.status = status;
} else {
  filter.status = {
    $in: [
      "pending",
      "under_review",
      "resubmitted",
      "changes_requested",
      "approved",
      "rejected",
      "completed",
    ],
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
    .sort({ lastSubmittedAt: -1, submittedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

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

      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: applications,
    });
  } catch (error) {
    return next(error);
  }
}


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

async function getVendorApplicationById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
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

    // Fetch packages belonging to this vendor account.
const packages = await VendorPackage.find({
  userId: String(application.userId?._id || application.userId),
})
  .select("-__v")
  .sort({ createdAt: -1 })
  .lean();

application.packages = packages;
application.packagesCount = packages.length;
    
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
  status: { $in: ["pending", "under_review", "resubmitted"] },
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

    // Debug: Check services saved in vendor onboarding.

// Validate selected vendor services.
const selectedServiceIds = [
  ...new Set(
    (onboarding.services || [])
      .filter(
        (service) =>
          service.showOnCustomerPage !== false &&
          service.isCustom !== true,
      )
      .map((service) => service.id || service._id)
      .filter(Boolean)
      .map(String),
  ),
];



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
  .filter(
    (service) =>
      service.isCustom === true &&
      typeof service.name === "string" &&
      service.name.trim().length >= 3,
  )
  .map((service) => ({
    name: service.name.trim(),
    showOnCustomerPage: service.showOnCustomerPage !== false,
  }));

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

    if (approvedVendor?.contactEmail) sendTemplate(approvedVendor.contactEmail, "vendorApproved", approvedVendor.businessName || "Vendor", approvedVendor.businessName ? `Business: ${approvedVendor.businessName}` : "").catch(() => {});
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
    const { reason } = req.body || {};


    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor application ID.",
      });
    }

    if (typeof reason !== "string" || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required.",
      });
    }

    const application = await VendorOnboarding.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }


    if (!["pending", "under_review", "resubmitted"].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can be rejected.",
      });
    }

    application.status = "rejected";
    application.rejectionReason = reason.trim();

    await application.save();

 

    if (application.contactEmail) sendTemplate(application.contactEmail, "vendorRejected", application.fullName || application.businessName || "Vendor", application.rejectionReason || "").catch(() => {});
    return res.status(200).json({
      success: true,
      message: "Vendor application rejected successfully.",
      data: application,
    });
  } catch (error) {
    console.error("REJECT VENDOR ERROR:", error);
    return next(error);
  }
}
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

    if (!["pending", "under_review", "resubmitted"].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can receive change requests.",
      });
    }

application.status = "changes_requested";
    application.requestChangesNote = note.trim();
    application.requestedFields = [
      ...new Set(requestedFields.map((field) => field.trim())),
    ];
    application.rejectionReason = "";

    await application.save();

    if (application.contactEmail) sendTemplate(application.contactEmail, "profileIncomplete", application.fullName || application.businessName || "Vendor", application.requestChangesNote || "").catch(() => {});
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

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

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
        deletedAt: null,
      },
      {
        $set: {
          isActive: body.isActive,
        },
      },
     {
  returnDocument: "after",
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
          ? "Vendor is not eligible for suspension or is already suspended."
          : "Vendor not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor suspended successfully.",
      data: {
        vendorId: vendor._id,
        publicVendorId: vendor.publicVendorId,
        isSuspended: vendor.isSuspended,
        suspensionReason: vendor.suspensionReason,
        suspendedAt: vendor.suspendedAt,
        suspendedBy: vendor.suspendedBy,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/admin/vendors/:id/reactivate
async function reactivateVendor(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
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


async function getVendorManagementActionQueue(req, res, next) {
  try {
    const applications = await VendorOnboarding.find({
status: {
  $in: ["pending", "under_review", "resubmitted"],
},    })
      .populate("userId", "fullName phoneNumber email vendorId")
      .populate("primaryCategoryId", "name slug")
    .sort({ lastSubmittedAt: -1, submittedAt: -1, createdAt: -1 })
      .lean();

    const profileChanges = await VendorProfileChange.find({
      status: "pending",
    })
      .populate("userId", "fullName phoneNumber email vendorId")
      .sort({ createdAt: -1 })
      .lean();

    const queue = applications.map((application) => {
      const missing = [];
      const documents = application.documents || {};

      const businessComplete = Boolean(
        application.businessName?.trim() &&
        application.ownerName?.trim() &&
        (application.contactPhone ||
          application.userId?.phoneNumber)?.trim()
      );

      const locationComplete = Boolean(
        application.addressLine?.trim() &&
        application.city?.trim() &&
        application.state?.trim() &&
        application.serviceCities?.length
      );

      if (!businessComplete) {
        missing.push("Business Information");
      }

      if (!locationComplete) {
        missing.push("Business Location & Service Areas");
      }

      if (!application.profilePhoto?.publicId) {
        missing.push("Profile Photo");
      }

      if (!application.documents?.pan?.publicId) {
        missing.push("PAN Document");
      }

      if (!application.documents?.gst?.publicId) {
        missing.push("GST Certificate");
      }

      if (!application.brochures?.length) {
        missing.push("Brochure");
      }

      const pendingDocuments = [];

      ["pan", "gst", "businessLicense"].forEach((type) => {
        const document = documents[type];

        if (document?.publicId && document.status === "pending") {
          pendingDocuments.push(type);
        }

        if (document?.status === "rejected") {
          pendingDocuments.push(`${type} rejected`);
        }
      });

      return {
        applicationId: application._id,
        vendorId: application.userId?.vendorId || null,
        businessName: application.businessName,
        ownerName: application.ownerName,
        city: application.city,
        state: application.state,
        category:
          application.primaryCategoryId?.name ||
          application.serviceCategory ||
          "Uncategorized",
        applicationStatus: application.status,
        missing,
        pendingDocuments,
        requestChangesNote: application.requestChangesNote || "",
        submittedAt: application.submittedAt,
        actionRequired:
          missing.length > 0 ||
          pendingDocuments.length > 0 ||
          application.status === "under_review",
      };
    });

    const profileChangeQueue = profileChanges.map((request) => ({
      type: "profile_change",
      requestId: request._id,
      vendorId: request.userId?.vendorId || null,
      businessName: request.changes?.businessName || "",
      ownerName: request.changes?.ownerName || "",
      status: request.status,
      requestedFields: request.requestedFields || [],
      reviewNote: request.reviewNote || "",
      submittedAt: request.createdAt,
    }));

    return res.status(200).json({
      success: true,
      message: "Vendor admin action queue fetched successfully.",
      data: {
        applicationActionCount: queue.filter(
          (item) => item.actionRequired
        ).length,
        pendingProfileChanges: profileChangeQueue.length,
        totalActions: queue.filter(
          (item) => item.actionRequired
        ).length + profileChangeQueue.length,
        applications: queue,
        profileChanges: profileChangeQueue,
      },
    });
  } catch (error) {
    return next(error);
  }
}


// GET /api/admin/vendors/dashboard/stats
async function getVendorDashboardStats(req, res, next) {
try {
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.set("Pragma", "no-cache");
    res.set("Expires", "0");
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

const [freeVendors, paidVendors] = await Promise.all([
  VendorSubscription.countDocuments({
    status: "active",
    finalAmount: 0,
  }),

  VendorSubscription.countDocuments({
    status: "active",
    finalAmount: { $gt: 0 },
  }),
]);

const [
  panVerified,
  panPending,
  panMissing,
  gstVerified,
  businessProofVerified,
] = await Promise.all([
  VendorOnboarding.countDocuments({
    "documents.pan.status": "approved",
  }),

  VendorOnboarding.countDocuments({
    "documents.pan.status": "pending",
  }),

  VendorOnboarding.countDocuments({
    $or: [
      { "documents.pan.status": "not_submitted" },
      { "documents.pan.status": { $exists: false } },
      { "documents.pan.status": null },
    ],
  }),

  VendorOnboarding.countDocuments({
    "documents.gst.status": "approved",
  }),

  VendorOnboarding.countDocuments({
    "documents.businessLicense.status": "approved",
  }),
]);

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
  paidVendors,
  paidVendorCountAvailable: true,

  kyc: {
    panVerified,
    panPending,
    panMissing,
    gstVerified,
    businessProofVerified,
  },
},
    });
  } catch (error) {
    return next(error);
  }
}


async function getVendorCategorySummary(req, res, next) {
  try {
    const categories = await Category.aggregate([
      {
        $match: {
          parentId: null,
          isActive: true,
        },
      },
      {
        $lookup: {
          from: Vendor.collection.name,
          let: { categoryId: "$_id" },
          pipeline: [
            {
              $match: {
                deletedAt: null,
                $expr: {
                  $in: ["$$categoryId", "$categoryIds"],
                },
              },
            },
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                active: {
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
              },
            },
          ],
          as: "vendorStats",
        },
      },
      {
        $lookup: {
          from: VendorOnboarding.collection.name,
          let: { categoryId: "$_id" },
          pipeline: [
            {
              $match: {
           status: { $in: ["pending", "under_review", "resubmitted"] },
                $expr: {
                  $eq: ["$primaryCategoryId", "$$categoryId"],
                },
              },
            },
            { $count: "total" },
          ],
          as: "applicationStats",
        },
      },
      {
        $set: {
          vendorStats: {
            $ifNull: [
              { $arrayElemAt: ["$vendorStats", 0] },
              { total: 0, active: 0 },
            ],
          },
          pendingReview: {
            $ifNull: [
              {
                $arrayElemAt: ["$applicationStats.total", 0],
              },
              0,
            ],
          },
        },
      },
      {
        $project: {
          _id: 0,
          categoryId: "$_id",
          category: "$name",
          totalVendors: {
            $add: ["$vendorStats.total", "$pendingReview"],
          },
          active: "$vendorStats.active",
          pendingReview: 1,
        },
      },
      { $sort: { category: 1 } },
    ]);

    return res.status(200).json({
      success: true,
      message: "Vendor category summary fetched successfully.",
      data: categories,
    });
  } catch (error) {
    return next(error);
  }
}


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
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/admin/vendors/:id/documents/:documentType/view
async function viewVendorDocument(req, res, next) {
  try {
    const { id, documentType } = req.params;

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
    const { status, rejectionReason } = req.body || {};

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
      typeof rejectionReason === "string"
        ? rejectionReason.trim()
        : "";

    if (status === "rejected" && !reason) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required.",
      });
    }

    const application = await VendorOnboarding.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

    if (
      !["pending", "under_review", "resubmitted"].includes(
        application.status
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Documents can only be reviewed for applications awaiting review.",
      });
    }

    // Get the document after validating the application.
    const document = application.documents?.[documentType];

    if (!document?.publicId) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    document.status = status;
    document.rejectionReason =
      status === "rejected" ? reason : "";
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
      },
    });
  } catch (error) {
    return next(error);
  }
}


module.exports = {
  getVendorApplications,
  getAllRegisteredVendors,
  getVendorManagementActionQueue,
  getVendorApplicationById,
  approveVendor,
  reviewVendorDocument,
  rejectVendor,
  suspendVendor,
  reactivateVendor,
  updateVendorActivationStatus,
  getVendorDashboardStats,
  getVendorCategorySummary,
  getVendorLocationStats,
  exportVendorsCsv,
  viewVendorDocument,
  requestVendorChanges,
  viewVendorBrochure,
};