const crypto = require("crypto");
const RazorpayWebhookEvent = require("../models/RazorpayWebhookEvent");

async function handleRazorpayWebhook(req, res) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("RAZORPAY_WEBHOOK_SECRET is not configured");

      return res.status(500).json({
        success: false,
        message: "Webhook configuration error",
      });
    }

    // Razorpay signature
    const razorpaySignature = req.headers["x-razorpay-signature"];

    if (!razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay signature",
      });
    }

    // Raw request body is required for signature verification.
    if (!Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook request body",
      });
    }

    // Generate expected HMAC SHA256 signature.
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.body)
      .digest("hex");
     

    // Validate signature format and compare safely.
    if (!/^[a-fA-F0-9]{64}$/.test(razorpaySignature)) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpaySignature, "hex");

    if (
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      console.error("Razorpay webhook signature verification failed");

      return res.status(400).json({
        success: false,
        message: "Webhook signature verification failed",
      });
    }

    // Parse JSON only after signature verification.
    let webhookData;

    try {
      webhookData = JSON.parse(req.body.toString("utf8"));
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook JSON",
      });
    }

    const eventId = req.headers["x-razorpay-event-id"];
    const eventName = webhookData.event;

    if (!eventId || typeof eventId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay event ID",
      });
    }

    if (!eventName || typeof eventName !== "string") {
      return res.status(400).json({
        success: false,
        message: "Missing webhook event name",
      });
    }

    // Prevent duplicate webhook processing.
    try {
      await RazorpayWebhookEvent.create({
        eventId,
        event: eventName,
        processed: false,
      });
    } catch (error) {
      if (error.code === 11000) {
        console.log("Duplicate Razorpay webhook:", eventId);

        return res.status(200).json({
          success: true,
          message: "Webhook already received",
        });
      }

      throw error;
    }

    console.log("Verified Razorpay webhook received:", {
      eventId,
      event: eventName,
    });

    // Payment-specific business logic will be added here.
    // Do not mark processed=true until that logic succeeds.

    return res.status(200).json({
      success: true,
      message: "Webhook received and verified successfully",
    });
  } catch (error) {
    console.error(
      "RAZORPAY WEBHOOK ERROR:",
      error.stack || error
    );

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
}

module.exports = {
  handleRazorpayWebhook,
};