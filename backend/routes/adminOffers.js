const express = require("express");
const User = require("../models/User");
const { requireSuperAdmin } = require("../middleware/requireSuperAdmin");
const { sendTemplate } = require("../services/emailService");

const router = express.Router();
router.use(requireSuperAdmin);

// POST /api/admin/offers
// Body: { title, description, discount, code, validTill, audience: "customers"|"vendors"|"all", emails?: string[] }
router.post("/", async (req, res) => {
  try {
    const { title, description = "", discount, code, validTill, audience = "customers", emails } = req.body || {};
    if (!title || !discount || !code || !validTill) {
      return res.status(400).json({ success: false, message: "title, discount, code and validTill are required." });
    }
    if (!["customers", "vendors", "all"].includes(audience)) {
      return res.status(400).json({ success: false, message: "audience must be customers, vendors or all." });
    }
    let recipients;
    if (Array.isArray(emails) && emails.length) {
      recipients = [...new Set(emails.map((e) => String(e).trim().toLowerCase()).filter((e) => e.includes("@")))].map((email) => ({ email, name: "there" }));
    } else {
      const roles = audience === "all" ? ["customer", "vendor"] : [audience.slice(0, -1)];
      recipients = await User.find({ role: { $in: roles }, email: { $exists: true, $ne: "" } }).select("name email").lean();
    }
    let sent = 0;
    let failed = 0;
    for (const user of recipients) {
      try {
        await sendTemplate(user.email, "offer", { name: user.name || "there", title, description, discount, code, validTill });
        sent += 1;
      } catch (error) {
        failed += 1;
        console.error("Offer email failed for", user.email, error.message);
      }
    }
    return res.json({ success: true, message: "Offer emails processed.", total: recipients.length, sent, failed });
  } catch (error) {
    console.error("Send offer failed:", error);
    return res.status(500).json({ success: false, message: "Failed to send offer emails." });
  }
});

module.exports = router;
