const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { requireAuth } = require("../middleware/requireAuth");
const { requireRole } = require("../middleware/requireRole");

const {
  submitVendorProfileChange,
  getVendorProfileChangeStatus,
} = require("../controllers/vendorProfileChangeController");

const router = express.Router();

router.get(
  "/",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  getVendorProfileChangeStatus,
);
router.post(
  "/",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  submitVendorProfileChange,
);

module.exports = router;
