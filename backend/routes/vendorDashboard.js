const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");

const { requireRole } = require("../middleware/requireRole");

const {
  getVendorDashboard,
} = require("../controllers/vendorDashboardController");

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

module.exports = router;
