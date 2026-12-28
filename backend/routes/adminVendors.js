const express = require("express");
const { requireSuperAdmin } = require("../middleware/requireSuperAdmin");
const {
  getVendorApplications,
    getAllRegisteredVendors, 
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
  viewVendorBrochure,
  requestVendorChanges,
  getVendorManagementActionQueue,
  getVendorCategorySummary,
  
} = require("../controllers/adminVendorController");
const {
  getProfileChangeRequests,
  reviewProfileChange,
} = require("../controllers/adminVendorProfileChangeController");

const router = express.Router();

// SuperAdmin authentication middleware
router.use(requireSuperAdmin);

// Profile change request management
router.get("/profile-changes", getProfileChangeRequests);


router.patch("/profile-changes/:id/approve", (req, res, next) => {
  req.params.action = "approve";
  return reviewProfileChange(req, res, next);
});

router.patch("/profile-changes/:id/reject", (req, res, next) => {
  req.params.action = "reject";
  return reviewProfileChange(req, res, next);
});

router.patch("/profile-changes/:id/request-changes", (req, res, next) => {
  req.params.action = "request-changes";
  return reviewProfileChange(req, res, next);
});

// Dashboard
router.get("/dashboard/stats", getVendorDashboardStats);
router.get("/dashboard/category-summary", getVendorCategorySummary);

// Vendor Management workspace action queue
router.get(
  "/dashboard/action-queue",
  getVendorManagementActionQueue
);

// Vendor listing and reports
router.get("/registered", getAllRegisteredVendors);
router.get("/", getVendorApplications);
router.get("/location-stats", getVendorLocationStats);
router.get("/export", exportVendorsCsv);
router.patch("/:id/documents/:documentType/review", reviewVendorDocument);
router.get("/:id/brochures/:brochureId/view", viewVendorBrochure);
router.get("/:id/documents/:documentType/view", viewVendorDocument);

// Vendor details
router.get("/:id", getVendorApplicationById);

// Approval, rejection and change requests
router.patch("/:id/approve", approveVendor);
router.patch("/:id/reject", rejectVendor);
router.patch("/:id/request-changes", requestVendorChanges);

// Activation and suspension
router.patch("/:id/activation", updateVendorActivationStatus);
router.patch("/:id/suspend", suspendVendor);
router.patch("/:id/reactivate", reactivateVendor);

module.exports = router;
