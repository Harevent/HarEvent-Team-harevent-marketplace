const {
  vendorDocumentUpload,
  validatePdfSignature,
} = require("../config/upload");
const express = require("express");
const mongoose = require("mongoose");

const Vendor = require("../models/Vendor");
const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { requireAuth } = require("../middleware/requireAuth");
const { requireRole } = require("../middleware/requireRole");

const {
  registerVendor,
  getMyVendorProfile,
  updateMyVendorProfile,
  uploadVendorDocument,
} = require("../controllers/vendorController");

const {
  getMySubscription,
  createMySubscription,
} = require("../controllers/vendorSubscriptionController");

const router = express.Router();

// VENDOR REGISTRATION
router.post("/register", verifyFirebaseToken, registerVendor);

// VENDOR: Get own profile.
router.get(
  "/me",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getMyVendorProfile,
);

// VENDOR: Update own profile.
router.put(
  "/me",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  updateMyVendorProfile,
);

// VENDOR: Create a subscription purchase request.
router.post(
  "/me/subscription",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  createMySubscription,
);

// VENDOR: Get own active subscription.
router.get(
  "/me/subscription",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getMySubscription,
);

router.post(
  "/me/documents/:documentType",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  vendorDocumentUpload.single("file"),
  validatePdfSignature,
  uploadVendorDocument,
);

// PUBLIC: Get approved, active, non-suspended vendors.
router.get("/", async (req, res, next) => {
  try {
    const {
      categoryId,
      eventTypeId,
      city,
      location,
      search,
      page = 1,
      limit = 12,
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
        message: "Page must be positive and limit must be between 1 and 50.",
      });
    }

    if (categoryId && !mongoose.isValidObjectId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    if (eventTypeId && !mongoose.isValidObjectId(eventTypeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event type ID.",
      });
    }

    // Suspended vendors remain able to log in but are hidden from customers.
    const filter = {
      approvalStatus: "approved",
      isActive: true,
      isSuspended: { $ne: true },
      deletedAt: null,
    };

    if (categoryId) {
      filter.categoryIds = categoryId;
    }

    if (eventTypeId) {
      filter.eventTypeIds = eventTypeId;
    }

    const citySearch = city || location;

    if (citySearch) {
      const safeCity = citySearch
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter["location.city"] = {
        $regex: safeCity,
        $options: "i",
      };
    }

    if (search && search.trim()) {
      const safeSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { businessName: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [vendors, total] = await Promise.all([
      Vendor.find(filter)
        .select(
          "publicVendorId businessName description categoryIds eventTypeIds contactPhone location serviceAreas images startingPrice currency createdAt",
        )
        .populate("categoryIds", "name slug")
        .populate("eventTypeIds", "name slug")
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
      data: vendors,
    });
  } catch (error) {
    return next(error);
  }
});

// CUSTOMER: Get details of one publicly available vendor.
router.get(
  "/:id",
  verifyFirebaseToken,
  requireAuth,
  requireRole("customer"),
  async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid vendor ID.",
        });
      }

      // Suspended vendors cannot be viewed by customers.
      const vendor = await Vendor.findOne({
        _id: id,
        approvalStatus: "approved",
        isActive: true,
        isSuspended: { $ne: true },
        deletedAt: null,
      })
        .select(
          "publicVendorId businessName description categoryIds selectedCategories eventTypeIds contactPhone contactEmail location serviceAreas images startingPrice currency createdAt",
        )
        .populate("categoryIds", "name slug description")
        .populate("selectedCategories.categoryId", "name slug")
        .populate("selectedCategories.serviceIds", "name slug")
        .populate("eventTypeIds", "name slug")
        .lean();

      if (!vendor) {
        return res.status(404).json({
          success: false,
          message: "Vendor not found.",
        });
      }

      return res.status(200).json({
        success: true,
        data: vendor,
      });
    } catch (error) {
      return next(error);
    }
  },
);

module.exports = router;
