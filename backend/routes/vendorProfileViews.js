const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { requireAuth } = require("../middleware/requireAuth");
const {
  requireApprovedVendor,
} = require("../middleware/requireApprovedVendor");

const {
  getVendorProfileViews,
  acknowledgeVendorProfileViews,
} = require("../controllers/vendorProfileViewController");

const router = express.Router();

router.use(verifyFirebaseToken, requireAuth, requireApprovedVendor);

router.get("/", getVendorProfileViews);
router.post("/acknowledge", acknowledgeVendorProfileViews);

module.exports = router;
