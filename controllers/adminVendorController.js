const cloudinary = require("../config/cloudinary");
const mongoose = require("mongoose");
const Vendor = require("../models/Vendor");
const SubscriptionPlan = require("../models/SubscriptionPlan");
const VendorSubscription = require("../models/VendorSubscription");
const VendorOnboarding = require("../models/VendorOnboarding");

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

  if (
    isSuspended !== undefined &&
    !["true", "false"].includes(isSuspended)
  ) {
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
      eventTypeId,
      isActive,
      isSuspended,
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

    const result = buildVendorFilter(req.query);

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    const { filter } = result;
    const skip = (pageNumber - 1) * limitNumber;

    const [vendors, total] = await Promise.all([
      Vendor.find(filter)
        .select("-__v")
        .populate("userId", "fullName phoneNumber email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      Vendor.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: vendors.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      filters: {
        status,
        search: search || null,
        city: city || null,
        state: state || null,
        categoryId: categoryId || null,
        eventTypeId: eventTypeId || null,
        isActive: isActive ?? null,
        isSuspended: isSuspended ?? null,
      },
      data: vendors,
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
      .populate("userId", "fullName phoneNumber email")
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
      .populate("suspendedBy", "fullName")
      .populate("reactivatedBy", "fullName")
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

    const onboarding = vendor.userId
      ? await VendorOnboarding.findOne({
          userId: vendor.userId._id || vendor.userId,
        }).lean()
      : null;

    if (onboarding) {
  const safeOnboarding = onboarding.toObject
    ? onboarding.toObject()
    : { ...onboarding };

  if (safeOnboarding.documents) {
    for (const documentType of [
      "pan",
      "gst",
      "businessLicense",
    ]) {
      if (safeOnboarding.documents[documentType]) {
        delete safeOnboarding.documents[documentType].publicId;
        delete safeOnboarding.documents[documentType].secureUrl;
      }
    }
  }

  vendor.onboarding = safeOnboarding;
} else {
  vendor.onboarding = null;
}

    return res.status(200).json({
      success: true,
      data: vendor,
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
        message: "Invalid vendor ID.",
      });
    }

    session = await mongoose.startSession();

    let approvedVendor;
    let subscription;

    await session.withTransaction(async () => {
      const vendor = await Vendor.findOne({
        _id: id,
        approvalStatus: "pending",
        deletedAt: null,
      }).session(session);

      if (!vendor) {
        throw new Error("VENDOR_NOT_PENDING");
      }

      const basicPlan = await SubscriptionPlan.findOne({
        name: "BASIC",
        isActive: true,
      }).session(session);

      if (!basicPlan) {
        throw new Error("BASIC_PLAN_NOT_CONFIGURED");
      }

      const existingActiveSubscription =
        await VendorSubscription.findOne({
          vendorId: vendor._id,
          status: "active",
        }).session(session);

      if (existingActiveSubscription) {
        throw new Error("ACTIVE_SUBSCRIPTION_EXISTS");
      }

      const approvedAt = new Date();
      const expiresAt = new Date(approvedAt);
      expiresAt.setUTCFullYear(expiresAt.getUTCFullYear() + 1);

      vendor.approvalStatus = "approved";
      vendor.isActive = true;
      vendor.isSuspended = false;
      vendor.suspensionReason = null;
      vendor.suspendedAt = null;
      vendor.suspendedBy = null;
      vendor.rejectionReason = null;
      vendor.reviewedBy = req.user.userId;
      vendor.reviewedAt = approvedAt;

      await vendor.save({ session });

      const pendingSubscription =
        await VendorSubscription.findOneAndUpdate(
          {
            vendorId: vendor._id,
            planId: basicPlan._id,
            status: "pending",
          },
          {
            $set: {
              status: "active",
              startsAt: approvedAt,
              expiresAt,
            },
          },
          {
            new: true,
            runValidators: true,
            session,
          },
        );

      if (pendingSubscription) {
        subscription = pendingSubscription;
      } else {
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

        subscription = createdSubscription;
      }

      approvedVendor = vendor;
    });

    return res.status(200).json({
      success: true,
      message:
        "Vendor approved and Basic subscription activated successfully.",
      data: {
        vendor: approvedVendor,
        subscription,
      },
    });
  } catch (error) {
    if (error.message === "VENDOR_NOT_PENDING") {
      const exists = await Vendor.exists({
        _id: req.params.id,
        deletedAt: null,
      });

      return res.status(exists ? 409 : 404).json({
        success: false,
        message: exists
          ? "Vendor application has already been reviewed."
          : "Vendor application not found.",
      });
    }

    if (error.message === "BASIC_PLAN_NOT_CONFIGURED") {
      return res.status(409).json({
        success: false,
        message: "Active Basic subscription plan is not configured.",
      });
    }

    if (
      error.message === "ACTIVE_SUBSCRIPTION_EXISTS" ||
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message: "Vendor already has an active subscription.",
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
    const { rejectionReason } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    if (
      typeof rejectionReason !== "string" ||
      !rejectionReason.trim()
    ) {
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
          ? "Vendor application has already been reviewed."
          : "Vendor application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor rejected successfully.",
      data: vendor,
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

    if (
      Object.keys(body).length !== 1 ||
      typeof body.isActive !== "boolean"
    ) {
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
      typeof req.body?.reason === "string"
        ? req.body.reason.trim()
        : "";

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
      },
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

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    const allowedDocuments = ["pan", "gst", "businessLicense"];

    if (!allowedDocuments.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document type.",
      });
    }

    const vendor = await Vendor.findOne({
      _id: id,
      deletedAt: null,
    }).select("userId");

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found.",
      });
    }

    if (!vendor.userId) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding record not found.",
      });
    }

    const onboarding = await VendorOnboarding.findOne({
      userId: vendor.userId,
    }).select(`documents.${documentType}`);

    const document = onboarding?.documents?.[documentType];

    if (!document?.publicId) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const expiresAt = Math.floor(Date.now() / 1000) + 120;

    const downloadUrl = cloudinary.utils.private_download_url(
      document.publicId,
      "pdf",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: expiresAt,
        attachment: false,
      },
    );

    return res.redirect(302, downloadUrl);
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/admin/vendors/:id/documents/:documentType/review
async function reviewVendorDocument(req, res, next) {
  try {
    const { id, documentType } = req.params;
    const { status, rejectionReason } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    const allowedDocuments = ["pan", "gst", "businessLicense"];

    if (!allowedDocuments.includes(documentType)) {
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

    if (status === "rejected" && !reason) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required.",
      });
    }

    if (reason.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason cannot exceed 500 characters.",
      });
    }

    const vendor = await Vendor.findOne({
      _id: id,
      deletedAt: null,
    }).select("userId");

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found.",
      });
    }

    if (!vendor.userId) {
      return res.status(409).json({
        success: false,
        message: "Vendor is not linked to an onboarding record.",
      });
    }

    const documentPath = `documents.${documentType}`;

    const update = {
      [`${documentPath}.status`]: status,
      [`${documentPath}.rejectionReason`]:
        status === "rejected" ? reason : "",
      [`${documentPath}.reviewedAt`]: new Date(),
    };

const onboarding = await VendorOnboarding.findOneAndUpdate(
  {
    userId: vendor.userId,
    [`${documentPath}.status`]: "pending",
    [`${documentPath}.publicId`]: {
      $exists: true,
      $nin: ["", null],
    },
  },
      { $set: update },
      { new: true, runValidators: true },
    ).select(`documents.${documentType}`);

    if (!onboarding) {
      return res.status(409).json({
        success: false,
        message: "Document not found or is not awaiting review.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Vendor ${documentType} document ${status} successfully.`,
      data: onboarding.documents[documentType],
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getVendorApplications,
  getVendorApplicationById,
  approveVendor,
  reviewVendorDocument,
  rejectVendor,
  suspendVendor,
  reactivateVendor,
  updateVendorActivationStatus,
  getVendorDashboardStats,
  getVendorLocationStats,
  exportVendorsCsv,
  viewVendorDocument,
};
