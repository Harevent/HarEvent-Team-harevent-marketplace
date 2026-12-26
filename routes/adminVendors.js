const express = require("express");

const {
  verifyFirebaseToken,
} = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");
const {
  requireAdminDepartment,
} = require("../middleware/requireAdminDepartment");

const {
  getVendorApplications,
  getVendorLocationStats,
  getVendorApplicationById,
  approveVendor,
  rejectVendor,
  updateVendorActivationStatus,
  getVendorDashboardStats,
  exportVendorsCsv,
  suspendVendor,
  reactivateVendor,
  reviewVendorDocument,
  viewVendorDocument,
} = require("../controllers/adminVendorController");

const router = express.Router();

// All Admin Vendor Management routes require authentication.
router.use(
  verifyFirebaseToken,
  requireAuth,
  requireAdminDepartment("vendor_manager")
);

// Dashboard
router.get("/dashboard/stats", getVendorDashboardStats);

// Vendor listing and reports
router.get("/", getVendorApplications);
router.get("/location-stats", getVendorLocationStats);
router.get("/export", exportVendorsCsv);
router.patch(
  "/:id/documents/:documentType/review",
  reviewVendorDocument,
);

router.get(
  "/:id/documents/:documentType/view",
  viewVendorDocument,
);

// Vendor details
router.get("/:id", getVendorApplicationById);

// Approval and rejection
router.patch("/:id/approve", approveVendor);
router.patch("/:id/reject", rejectVendor);

// Activation and suspension
router.patch("/:id/activation", updateVendorActivationStatus);
router.patch("/:id/suspend", suspendVendor);
router.patch("/:id/reactivate", reactivateVendor);

module.exports = router;