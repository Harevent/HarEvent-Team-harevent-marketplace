const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { requireAuth } = require("../middleware/requireAuth");
const {
  requireApprovedVendor,
} = require("../middleware/requireApprovedVendor");

const {
  createVendorBooking,
  getVendorBookings,
  getVendorCalendarAvailability,
  getPublicVendorCalendarAvailability,
  deleteVendorBooking,
} = require("../controllers/vendorBookingController");

const router = express.Router();

// Public calendar availability for customer-facing vendor profiles.
router.get("/public/:vendorId/calendar", getPublicVendorCalendarAvailability);

// All remaining routes require an authenticated, approved vendor.
router.use(verifyFirebaseToken, requireAuth, requireApprovedVendor);

// All blocked-date routes require an authenticated, approved vendor.
router.use(verifyFirebaseToken, requireAuth, requireApprovedVendor);

// POST /api/vendor/bookings
router.post("/", createVendorBooking);

// GET /api/vendor/bookings
router.get("/", getVendorBookings);

// GET /api/vendor/bookings/calendar
router.get("/calendar", getVendorCalendarAvailability);

// DELETE /api/vendor/bookings/:id
router.delete("/:id", deleteVendorBooking);

module.exports = router;
