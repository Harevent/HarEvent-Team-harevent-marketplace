const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { requireAuth } = require("../middleware/requireAuth");

const {
  recordVendorProfileView,
} = require("../controllers/vendorProfileViewController");

const router = express.Router();

router.use(verifyFirebaseToken, requireAuth);

// POST /api/profile-views/:vendorId
router.post("/:vendorId", recordVendorProfileView);

module.exports = router;
