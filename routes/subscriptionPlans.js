const express = require("express");

const {
  getSubscriptionPlans,
} = require("../controllers/subscriptionPlanController");

const router = express.Router();

// Public route: Get all active subscription plans.
router.get("/", getSubscriptionPlans);

module.exports = router;