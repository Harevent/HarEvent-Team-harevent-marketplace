
const express = require("express");
const router = express.Router();



const {
  handleRazorpayWebhook,
} = require("../controllers/razorpayWebhookController");

router.post("/", (req, res, next) => {
 
  next();
}, handleRazorpayWebhook);

module.exports = router;
