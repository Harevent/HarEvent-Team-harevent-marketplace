
const express = require("express");

const {
  verifyFirebaseToken,
} = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");
const { requireRole } = require("../middleware/requireRole");

const {
  getLeadDashboardStats,
  getAdminLeads,
  getAdminLeadById,
} = require("../controllers/adminLeadController");

const router = express.Router();

// All Admin Lead Management routes require authentication.
router.use(
  verifyFirebaseToken,
  requireAuth,
  requireRole("admin", "super_admin")
);

// GET /api/admin/leads/dashboard
router.get("/dashboard", getLeadDashboardStats);

// GET /api/admin/leads
router.get("/", getAdminLeads);

// GET /api/admin/leads/:id
router.get("/:id", getAdminLeadById);

module.exports = router;
