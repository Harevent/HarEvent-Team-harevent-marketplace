const express = require("express");

const { verifyFirebaseToken } = require("../middleware/firebaseAuth");

const { requireAuth } = require("../middleware/requireAuth");

const { requireRole } = require("../middleware/requireRole");

const { vendorDocumentUpload } = require("../config/upload");

const {
  uploadVendorDocument,
} = require("../controllers/vendorUploadController");

const router = express.Router();
router.get("/test-upload-route", (req, res) => {
  res.json({ success: true, message: "Vendor upload route is working" });
});
// Upload or replace PAN, GST, or business license.
router.post(
  "/me/documents/:documentType",
  verifyFirebaseToken,
  requireAuth,
  requireRole("vendor"),
  vendorDocumentUpload.single("file"),
  uploadVendorDocument,
);

module.exports = router;
