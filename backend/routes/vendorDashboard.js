const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");

const { requireRole } = require("../middleware/requireRole");

const {
  getVendorDashboard,
} = require("../controllers/vendorDashboardController");

const {
  uploadVendorPortfolioMedia,
  getMyPortfolioMedia,
  deleteMyPortfolioMedia,
  uploadMyBrochure,
  getMyBrochures,
  viewMyBrochure,
  deleteMyBrochure,
} = require("../controllers/vendorUploadController");
const {
  getMyVendorServices,
  updateMyVendorServices,
} = require("../controllers/vendorServiceController");

const {
  getMyPackages,
  createMyPackage,
  updateMyPackage,
  deleteMyPackage,
  toggleMyPackagePublish,
} = require("../controllers/vendorPackageController");

const {
  vendorPortfolioUpload,
  vendorDocumentUpload,
} = require("../config/upload");

const router = express.Router();

// Only authenticated vendor accounts can access the dashboard.
// Pending and rejected vendors can still view their approval status.
router.get(
  "/",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getVendorDashboard,
);
// Vendor service management
router.get(
  "/services",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getMyVendorServices,
);

router.put(
  "/services",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  updateMyVendorServices,
);

// Vendor package management
router.get(
  "/packages",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getMyPackages,
);
// Upload vendor portfolio media.
router.post(
  "/me/portfolio",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  vendorPortfolioUpload.single("file"),
  uploadVendorPortfolioMedia,
);

// Get vendor portfolio media.
router.get(
  "/me/portfolio",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getMyPortfolioMedia,
);

// Delete vendor portfolio media.
router.delete(
  "/me/portfolio/:mediaId",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  deleteMyPortfolioMedia,
);

router.post(
  "/packages",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  createMyPackage,
);

router.put(
  "/packages/:packageId",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  updateMyPackage,
);

router.delete(
  "/packages/:packageId",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  deleteMyPackage,
);

router.patch(
  "/packages/:packageId/publish",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  toggleMyPackagePublish,
);

// Upload vendor brochure PDF.
router.post(
  "/me/brochures",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  vendorDocumentUpload.single("file"),
  uploadMyBrochure,
);

// Get vendor brochures.
router.get(
  "/me/brochures",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getMyBrochures,
);

// View vendor brochure PDF in browser.
router.get(
  "/me/brochures/:brochureId/view",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  viewMyBrochure,
);

// Delete vendor brochure.
router.delete(
  "/me/brochures/:brochureId",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  deleteMyBrochure,
);

module.exports = router;
