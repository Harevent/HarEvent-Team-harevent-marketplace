const express = require("express");

const {
  verifyFirebaseToken,
} = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");
const { requireRole } = require("../middleware/requireRole");

const {
  getMySubscription,
  createMySubscription,
  getMySubscriptionPricing,
  verifyMySubscriptionPayment,
} = require("../controllers/vendorSubscriptionController");

const router = express.Router();

router.get(
  "/my-pricing",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getMySubscriptionPricing,
);

router.get(
  "/me",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getMySubscription,
);

router.post(
  "/",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  createMySubscription,
);
router.post(
  "/create-order",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  createMySubscription,
);

router.post(
  "/verify-payment",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  verifyMySubscriptionPayment,
);

module.exports = router;