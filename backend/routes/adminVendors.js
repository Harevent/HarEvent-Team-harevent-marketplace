const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");
const { requireRole } = require("../middleware/requireRole");

const {
  getVendorApplications,
  getVendorApplicationById,
  approveVendor,
  rejectVendor,
  getPendingVendorProfileChanges,
  approveVendorProfileChange,
  rejectVendorProfileChange,
} = require("../controllers/adminVendorController");

const router = express.Router();

// All Admin Vendor Management routes require authentication.
router.use(
  verifyFirebaseToken,
  requireAuth,
  requireRole("admin", "super_admin"),
);

// GET /api/admin/vendors
router.get("/", getVendorApplications);

// GET /api/admin/vendors/profile-changes/pending
router.get("/profile-changes/pending", getPendingVendorProfileChanges);

// PATCH profile-change requests
router.patch("/profile-changes/:id/approve", approveVendorProfileChange);

router.patch("/profile-changes/:id/reject", rejectVendorProfileChange);

// Vendor registration routes
router.get("/:id", getVendorApplicationById);
router.patch("/:id/approve", approveVendor);
router.patch("/:id/reject", rejectVendor);

module.exports = router;
