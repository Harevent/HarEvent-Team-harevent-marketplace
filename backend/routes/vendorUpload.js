const express = require("express");

const router = express.Router();

router.get("/test-upload-route", (req, res) => {
  res.json({ success: true, message: "Vendor upload route is working" });
});

module.exports = router;
