const express = require("express");

const {
  verifyFirebaseToken,
} = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");
const {
  requireAdminDepartment,
} = require("../middleware/requireAdminDepartment");

const {
  getLeadDashboardStats,
  getAdminLeads,
  getAdminLeadById,
} = require("../controllers/adminLeadController");

const {
  assignLeadToVendor,
  bulkAssignLead,
  getLeadAssignmentHistory,
} = require("../controllers/adminLeadAssignmentController");

const router = express.Router();

// All Admin Lead Management routes require Admin authentication.
router.use(
  verifyFirebaseToken,
  requireAuth,
  requireAdminDepartment("lead_manager")
);

// Assignment routes
router.post("/:id/assign", assignLeadToVendor);
router.post("/:id/bulk-assign", bulkAssignLead);
router.get("/:id/assignments", getLeadAssignmentHistory);

// Existing Admin Lead Management routes
router.get("/dashboard", getLeadDashboardStats);
router.get("/", getAdminLeads);
router.get("/:id", getAdminLeadById);

module.exports = router;