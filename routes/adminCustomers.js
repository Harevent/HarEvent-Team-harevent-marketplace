
const express = require("express");

const {
  verifyFirebaseToken,
} = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");
const {
  requireCustomerManagementAccess,
} = require("../middleware/requireCustomerManagementAccess");

const {
  getCustomerStats,
  getCustomerCityStats,
  getAllCustomers,
  exportCustomers,
  getCustomerById,
  updateCustomerProfile,
  updateCustomerStatus,
} = require("../controllers/adminCustomerController");
const router = express.Router();

// All Admin Customer routes require authentication.
router.use(
  verifyFirebaseToken,
  requireAuth,
  requireCustomerManagementAccess
);

// GET /api/admin/customers
router.get("/", getAllCustomers);

// GET /api/admin/customers/stats/cities
router.get("/stats/cities", getCustomerCityStats);

// GET /api/admin/customers/stats
router.get("/stats", getCustomerStats);

// GET /api/admin/customers/export
router.get("/export", exportCustomers);

// GET /api/admin/customers/:id
router.get("/:id", getCustomerById);

// PATCH /api/admin/customers/:id/activate
router.patch("/:id/activate", (req, res, next) => {
  req.body = { action: "activate" };
  updateCustomerStatus(req, res, next);
});

// PATCH /api/admin/customers/:id/deactivate
router.patch("/:id/deactivate", (req, res, next) => {
  req.body = { action: "deactivate" };
  updateCustomerStatus(req, res, next);
});

// PATCH /api/admin/customers/:id/block
router.patch("/:id/block", (req, res, next) => {
  req.body = { action: "block" };
  updateCustomerStatus(req, res, next);
});

// PATCH /api/admin/customers/:id/unblock
router.patch("/:id/unblock", (req, res, next) => {
  req.body = { action: "unblock" };
  updateCustomerStatus(req, res, next);
});
// PATCH /api/admin/customers/:id
router.patch("/:id", updateCustomerProfile);

module.exports = router;
