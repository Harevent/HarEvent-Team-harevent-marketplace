
const express = require("express");

const {
  verifyFirebaseToken,
} = require("../middleware/firebaseAuth");

const {
  requireAuth,
} = require("../middleware/requireAuth");

const {
  requireRole,
} = require("../middleware/requireRole");

const {
  getVendorDashboard,
  getVendorBookingHistory,
} = require("../controllers/vendorDashboardController");

const router = express.Router();

// Only authenticated vendor accounts can access these routes.
// Pending and rejected vendors can still view their dashboard.

const vendorAuthentication = [
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
];

// GET /api/vendor/dashboard
// Retrieve vendor dashboard information.
router.get(
  "/",
  ...vendorAuthentication,
  getVendorDashboard,
);

// GET /api/vendor/dashboard/bookings
// Retrieve actual customer booking history for this vendor.
router.get(
  "/bookings",
  ...vendorAuthentication,
  getVendorBookingHistory,
);

module.exports = router;
