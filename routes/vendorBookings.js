
const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { requireAuth } = require("../middleware/requireAuth");
const {
  requireApprovedVendor,
} = require("../middleware/requireApprovedVendor");

const {
  createVendorBooking,
  getVendorBookings,
  deleteVendorBooking,
} = require("../controllers/vendorBookingController");

const router = express.Router();

// All blocked-date routes require an authenticated, approved vendor.
router.use(
  verifyFirebaseToken,
  requireAuth,
  requireApprovedVendor,
);

// POST /api/vendor/bookings
router.post("/", createVendorBooking);

// GET /api/vendor/bookings
router.get("/", getVendorBookings);

// DELETE /api/vendor/bookings/:id
router.delete("/:id", deleteVendorBooking);

module.exports = router;
