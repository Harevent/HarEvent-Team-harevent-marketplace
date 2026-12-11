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

module.exports = router;
