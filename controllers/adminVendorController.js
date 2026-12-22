
const mongoose = require("mongoose");
const Vendor = require("../models/Vendor");
const SubscriptionPlan = require("../models/SubscriptionPlan");
const VendorSubscription = require("../models/VendorSubscription");

// Escape special regex characters for safe text searching.
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeCsvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);

  // Prevent spreadsheet formula injection.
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

// GET: List and filter vendor app lications.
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
      page = 1,
      limit = 10,
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    // Validate status and pagination.
    if (
      !["pending", "approved", "rejected", "all"].includes(status) ||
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

    // Validate category and event type IDs.
    if (
      (categoryId && !mongoose.isValidObjectId(categoryId)) ||
      (eventTypeId && !mongoose.isValidObjectId(eventTypeId))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID or event type ID.",
      });
    }

    // Validate active status.
    if (
      isActive !== undefined &&
      !["true", "false"].includes(isActive)
    ) {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    // Build vendor query.
    const filter = {
      deletedAt: null,
    };

    if (status !== "all") {
      filter.approvalStatus = status;
    }

    // Search by business name or public Vendor ID.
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

    // Filter by city.
    if (city && city.trim()) {
      filter["location.city"] = {
        $regex: escapeRegex(city.trim()),
        $options: "i",
      };
    }

    // Filter by state.
    if (state && state.trim()) {
      filter["location.state"] = {
        $regex: escapeRegex(state.trim()),
        $options: "i",
      };
    }

    // Filter by category.
    if (categoryId) {
      filter.categoryIds = categoryId;
    }

    // Filter by event type.
    if (eventTypeId) {
      filter.eventTypeIds = eventTypeId;
    }

    // Filter active or inactive vendors.
    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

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
      },
      data: vendors,
    });
  } catch (error) {
    return next(error);
  }
}


// GET: Export filtered vendors as CSV.
async function exportVendorsCsv(req, res, next) {
  try {
    const {
      status = "pending",
      search,
      city,
      state,
      categoryId,
      eventTypeId,
      isActive,
    } = req.query;

    // Validate filters using the same rules as vendor listing.
    if (!["pending", "approved", "rejected", "all"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor status.",
      });
    }

    if (
      (categoryId && !mongoose.isValidObjectId(categoryId)) ||
      (eventTypeId && !mongoose.isValidObjectId(eventTypeId))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID or event type ID.",
      });
    }

    if (
      isActive !== undefined &&
      !["true", "false"].includes(isActive)
    ) {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const filter = {
      deletedAt: null,
    };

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

    if (categoryId) {
      filter.categoryIds = categoryId;
    }

    if (eventTypeId) {
      filter.eventTypeIds = eventTypeId;
    }

    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const vendors = await Vendor.find(filter)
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
      vendor.createdAt
        ? new Date(vendor.createdAt).toISOString()
        : "",
    ]);

    const csv = createCsv(headers, rows);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="vendors-export.csv"'
    );

    return res.status(200).send("\uFEFF" + csv);
  } catch (error) {
    return next(error);
  }
}


// GET: View one vendor application.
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
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: vendor,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH: Approve a vendor and activate the free Basic subscription.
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
          }
        );

      if (pendingSubscription) {
        subscription = pendingSubscription;
      } else {
        const selectedCategoryIds = vendor.categoryIds;

        const priceBreakdown = selectedCategoryIds.map(
          (categoryId) => ({
            categoryId,
            amount: 0,
            currency: basicPlan.currency || "INR",
          })
        );

        const [createdSubscription] =
          await VendorSubscription.create(
            [
              {
                vendorId: vendor._id,
                planId: basicPlan._id,
                selectedCategoryIds,
                priceBreakdown,
                finalAmount: 0,
                status: "active",
                startsAt: approvedAt,
                expiresAt,
              },
            ],
            { session }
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
      }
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


// PATCH: Activate or deactivate an approved vendor.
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
      const existingVendor = await Vendor.findOne({
        _id: id,
        deletedAt: null,
      })
        .select("approvalStatus")
        .lean();

      if (!existingVendor) {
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


// GET: Vendor dashboard statistics.
async function getVendorDashboardStats(req, res, next) {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const baseFilter = {
      deletedAt: null,
    };

    const [
      totalVendors,
      pendingVendors,
      approvedVendors,
      rejectedVendors,
      activeVendors,
      inactiveVendors,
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
        isActive: true,
      }),

      Vendor.countDocuments({
        ...baseFilter,
        isActive: false,
      }),

      Vendor.countDocuments({
        ...baseFilter,
        createdAt: {
          $gte: thirtyDaysAgo,
          $lte: now,
        },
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
        newVendors,
        newVendorsPeriod: "Last 30 days",
      },
    });
  } catch (error) {
    return next(error);
  }
}

// GET: Vendor distribution grouped by city and state.
async function getVendorLocationStats(req, res, next) {
  try {
    const locations = await Vendor.aggregate([
      {
        $match: { deletedAt: null },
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
        $group: {
          _id: {
            city: "$cityName",
            state: "$stateName",
          },
          totalVendors: { $sum: 1 },
          pendingVendors: {
            $sum: { $cond: [{ $eq: ["$approvalStatus", "pending"] }, 1, 0] },
          },
          approvedVendors: {
            $sum: { $cond: [{ $eq: ["$approvalStatus", "approved"] }, 1, 0] },
          },
          rejectedVendors: {
            $sum: { $cond: [{ $eq: ["$approvalStatus", "rejected"] }, 1, 0] },
          },
          activeVendors: {
            $sum: { $cond: [{ $eq: ["$isActive", true] }, 1, 0] },
          },
          inactiveVendors: {
            $sum: { $cond: [{ $eq: ["$isActive", false] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          _id: 0,
          city: "$_id.city",
          state: "$_id.state",
          totalVendors: 1,
          pendingVendors: 1,
          approvedVendors: 1,
          rejectedVendors: 1,
          activeVendors: 1,
          inactiveVendors: 1,
        },
      },
      { $sort: { state: 1, city: 1 } },
    ]);

    const totalVendors = locations.reduce(
      (total, location) => total + location.totalVendors,
      0
    );

    return res.status(200).json({
      success: true,
      message: "Vendor location statistics fetched successfully.",
      data: {
        totalVendors,
        totalLocations: locations.length,
        locations,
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
  rejectVendor,
  updateVendorActivationStatus,
  getVendorDashboardStats,
  getVendorLocationStats,
  exportVendorsCsv,
};
