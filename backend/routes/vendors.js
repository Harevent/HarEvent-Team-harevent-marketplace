const express = require("express");
const mongoose = require("mongoose");

const Vendor = require("../models/Vendor");
const VendorPackage = require("../models/VendorPackage");
const Category = require("../models/Category");
const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { requireAuth } = require("../middleware/requireAuth");
const { requireRole } = require("../middleware/requireRole");
const {
  registerVendor,
  getMyVendorProfile,
  updateMyVendorProfile,
<<<<<<< HEAD
=======
  updateVendorPublicDetails,
  updateVendorResponseTime,
>>>>>>> origin/deployment
} = require("../controllers/vendorController");
const {
  getVendorDashboard,
} = require("../controllers/vendorDashboardController");
const {
  registerVendorOnboarding,
  saveVendorOnboardingDraft,
  submitVendorOnboarding,
  getOnboardingServices,
  updateOnboardingServices,
} = require("../controllers/vendorOnboardingController");

const {
  uploadVendorProfilePhoto,
  deleteVendorProfilePhoto,
  uploadVendorDocument,
  viewVendorDocument,
  deleteVendorDocument,
} = require("../controllers/vendorUploadController");
// Multer configuration for file uploads.
const {
  profilePhotoUpload,
  vendorDocumentUpload,
} = require("../config/upload");
// Vendor profile change routes.
const {
  submitVendorProfileChange,
  getVendorProfileChangeStatus,
} = require("../controllers/vendorProfileChangeController");
const router = express.Router();

//vendor registration onboarding
router.post("/onboarding", verifyFirebaseToken, registerVendorOnboarding);

// VENDOR ONBOARDING: Get available services for selected category.
router.get(
  "/onboarding/services/:categoryId",
  verifyFirebaseToken,
  getOnboardingServices,
);

// VENDOR ONBOARDING: Update selected services before admin approval.
router.put(
  "/me/onboarding/services",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  updateOnboardingServices,
);

// VENDOR: Save onboarding details as a draft.
router.put(
  "/me/onboarding/draft",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  saveVendorOnboardingDraft,
);
// VENDOR: Submit onboarding application for admin approval.
router.post(
  "/me/onboarding/submit",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  submitVendorOnboarding,
);
// VENDOR REGISTRATION after onboarding is completed. This endpoint is protected and requires a verified Firebase ID token.
// Firebase authentication is required.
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
<<<<<<< HEAD
=======

router.patch(
  "/me/response-time",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  updateVendorResponseTime,
);
// VENDOR: Update public business details without admin approval.
router.put(
  "/me/public-details",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  updateVendorPublicDetails,
);
>>>>>>> origin/deployment
// VENDOR: Upload or replace business profile photo.
router.post(
  "/me/profile-photo",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  profilePhotoUpload.single("file"),
  uploadVendorProfilePhoto,
);

// VENDOR: Delete business profile photo.
router.delete(
  "/me/profile-photo",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  deleteVendorProfilePhoto,
);

// VENDOR: Upload or replace PAN, GST, or business license.
router.post(
  "/me/documents/:documentType",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  vendorDocumentUpload.single("file"),
  uploadVendorDocument,
);
// VENDOR: View an uploaded business document.
router.get(
  "/me/documents/:documentType/view",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  viewVendorDocument,
);

// VENDOR: Delete an uploaded business document.
router.delete(
  "/me/documents/:documentType",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  deleteVendorDocument,
);

// VENDOR: Submit profile changes for admin approval.
router.post(
  "/profile-change",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  submitVendorProfileChange,
);

// VENDOR: Get own profile-change request status.
router.get(
  "/profile-change",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getVendorProfileChangeStatus,
);

// PUBLIC: Get approved and active vendors for the homepage.
// Supports category, event type, city, search and pagination.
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

    // Validate pagination.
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

    // Validate category ID.
    if (categoryId && !mongoose.isValidObjectId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    // Validate event type ID.
    if (eventTypeId && !mongoose.isValidObjectId(eventTypeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event type ID.",
      });
    }

    // Only approved, active and non-deleted vendors are public.
    const activeCategories = await Category.find({
      isActive: true,
      parentId: null,
    }).distinct("_id");

    const filter = {
      approvalStatus: "approved",
      isActive: true,
      deletedAt: null,
      categoryIds: { $in: activeCategories },
    };

    if (categoryId) {
      filter.$and = [
        { categoryIds: { $in: activeCategories } },
        { categoryIds: categoryId },
      ];
    }

    if (eventTypeId) {
      filter.eventTypeIds = eventTypeId;
    }

    // Accept either city or location as the city search parameter.
    const citySearch = city || location;

    if (citySearch) {
      const safeCity = citySearch.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter["location.city"] = {
        $regex: safeCity,
        $options: "i",
      };
    }

    // Search business name and description.
    if (search && search.trim()) {
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { businessName: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [vendors, total] = await Promise.all([
      Vendor.find(filter)
        .select(
          "userId publicVendorId businessName description categoryIds selectedCategories selectedVendorServiceIds customServices eventTypeIds contactPhone contactEmail whatsapp website instagram facebook district pincode experienceYears location serviceAreas images profilePhoto portfolioMedia brochures startingPrice currency approvalStatus isActive createdAt",
        )
        .populate({
          path: "categoryIds",
          match: { isActive: true, parentId: null },
          select: "name slug",
        })
        .populate({
          path: "selectedCategories.categoryId",
          match: { isActive: true, parentId: null },
          select: "name slug",
        })
        .populate({
          path: "selectedCategories.serviceIds",
          match: { isActive: true },
          select: "name slug",
        })
        .populate({
          path: "selectedVendorServiceIds",
          match: { isActive: true },
          select: "name slug categoryId",
        })
        .populate("eventTypeIds", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      Vendor.countDocuments(filter),
    ]);

    const packages = await VendorPackage.find({
      userId: {
        $in: vendors.map((vendor) => vendor.userId),
      },
      published: true,
    })
      .select("userId name price inclusions published createdAt")
      .sort({ createdAt: -1 })
      .lean();

    const packagesByUser = new Map();

    for (const pkg of packages) {
      const userKey = String(pkg.userId);

      if (!packagesByUser.has(userKey)) {
        packagesByUser.set(userKey, []);
      }

      packagesByUser.get(userKey).push({
        id: String(pkg._id),
        name: pkg.name,
        price: pkg.price,
        inclusions: pkg.inclusions,
      });
    }

    const vendorsWithPackages = vendors.map((vendor) => ({
      ...vendor,
      packages: packagesByUser.get(String(vendor.userId)) || [],
    }));

    return res.status(200).json({
      success: true,
      count: vendors.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: vendorsWithPackages,
    });
  } catch (error) {
    return next(error);
  }
});
// PUBLIC: Get brochures for an approved vendor profile.
router.get("/public/:publicVendorId/brochures", async (req, res, next) => {
  try {
    const { publicVendorId } = req.params;

    const vendor = await Vendor.findOne({
      publicVendorId,
      approvalStatus: "approved",
      isActive: true,
      deletedAt: null,
    })
      .select("publicVendorId brochures")
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: vendor.brochures || [],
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

      // Validate vendor ID.
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid vendor ID.",
        });
      }

      // Find only approved, active and non-deleted vendors.
      const vendor = await Vendor.findOne({
        _id: id,
        approvalStatus: "approved",
        isActive: true,
        deletedAt: null,
      })
        .select(
          [
            "publicVendorId",
            "businessName",
            "description",
            "categoryIds",
            "selectedCategories",
            "selectedVendorServiceIds",
            "customServices",
            "eventTypeIds",
            "contactPhone",
            "contactEmail",
            "whatsapp",
            "website",
            "instagram",
            "facebook",
            "district",
            "pincode",
            "experienceYears",
            "location",
            "serviceAreas",
            "images",
            "profilePhoto",
            "portfolioMedia",
            "brochures",
            "startingPrice",
            "currency",
            "approvalStatus",
            "isActive",
            "createdAt",
          ].join(" "),
        )
        .populate({
          path: "categoryIds",
          match: { isActive: true, parentId: null },
          select: "name slug description",
        })
        .populate({
          path: "selectedCategories.categoryId",
          match: { isActive: true, parentId: null },
          select: "name slug",
        })
        .populate({
          path: "selectedCategories.serviceIds",
          match: { isActive: true },
          select: "name slug",
        })
        .populate("eventTypeIds", "name slug")
        .lean();

      if (!vendor || !vendor.categoryIds?.length) {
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
