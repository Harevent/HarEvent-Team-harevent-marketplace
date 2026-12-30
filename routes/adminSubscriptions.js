
const express = require("express");

const {
  verifyFirebaseToken,
} = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");
const {
  requireAdminDepartment,
} = require("../middleware/requireAdminDepartment");

const {
  getAllSubscriptions,
  updateSubscriptionStatus,
} = require("../controllers/adminSubscriptionController");

const {
  createSubscriptionPlan,
  updateSubscriptionPlan,
  updateSubscriptionPlanPrice,
} = require("../controllers/adminSubscriptionPlanController");

const router = express.Router();

// Authentication and Admin authorization for all routes.
router.use(
  verifyFirebaseToken,
  requireAuth,
requireAdminDepartment("subscription_manager")
);

// GET: View all vendor subscriptions.
router.get("/", getAllSubscriptions);

// POST: Create a subscription plan.
router.post("/plans", createSubscriptionPlan);

// PATCH: Update plan details, features, limits, billing period or status.
router.patch("/plans/:planId", updateSubscriptionPlan);

// PATCH: Update Gold or Platinum plan price.
router.patch(
  "/plans/:planId/price",
  updateSubscriptionPlanPrice,
);

// PATCH: Manually update a vendor subscription's status and dates.
router.patch("/:id/status", updateSubscriptionStatus);

module.exports = router;
