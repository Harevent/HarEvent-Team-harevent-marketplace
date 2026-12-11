const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { requireAuth } = require("../middleware/requireAuth");
const {
  requireApprovedVendor,
} = require("../middleware/requireApprovedVendor");

const {
  createVendorBooking,
  getVendorBookings,
} = require("../controllers/vendorBookingController");

const router = express.Router();

// All booking routes require an authenticated, approved vendor.
router.use(
  verifyFirebaseToken,
  requireAuth,
  requireApprovedVendor
);

// POST /api/vendor/bookings
router.post("/", createVendorBooking);

// GET /api/vendor/bookings
router.get("/", getVendorBookings);

module.exports = router;
