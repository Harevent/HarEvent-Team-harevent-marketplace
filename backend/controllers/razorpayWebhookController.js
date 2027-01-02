const { sendTemplate } = require("../services/emailService");

const crypto = require("crypto");

const RazorpayWebhookEvent = require("../models/RazorpayWebhookEvent");
const {
  applyCapturedPayment,
} = require("../services/subscriptionPaymentService");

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

    const razorpaySignature =
      req.headers["x-razorpay-signature"];

    if (!razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay signature",
      });
    }

    if (!Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook request body",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.body)
      .digest();

    if (
      typeof razorpaySignature !== "string" ||
      !/^[a-fA-F0-9]{64}$/.test(razorpaySignature)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    const receivedSignature = Buffer.from(
      razorpaySignature,
      "hex",
    );

    if (
      !crypto.timingSafeEqual(
        expectedSignature,
        receivedSignature,
      )
    ) {
      console.error("Razorpay webhook signature verification failed");

      return res.status(400).json({
        success: false,
        message: "Webhook signature verification failed",
      });
    }

    // Parse only after verifying the signature.
    let webhookData;

    try {
      webhookData = JSON.parse(req.body.toString("utf8"));
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook JSON",
      });
    }

    const eventId = req.headers["x-razorpay-event-id"];
    const eventName = webhookData.event;

    if (
      typeof eventId !== "string" ||
      !eventId ||
      typeof eventName !== "string" ||
      !eventName
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay event ID or event name",
      });
    }

    // Register the event. An unprocessed duplicate can be retried.
    try {
      await RazorpayWebhookEvent.create({
        eventId,
        event: eventName,
        processed: false,
      });
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }

      const existingEvent = await RazorpayWebhookEvent.findOne({
        eventId,
      });

      if (!existingEvent) {
        throw error;
      }

      if (existingEvent.processed) {
        return res.status(200).json({
          success: true,
          message: "Webhook already processed",
        });
      }

      // If processed=false, continue so a previous failed attempt
      // can be retried by Razorpay.
    }

 

    // Process captured payments.
    if (eventName === "payment.captured") {
      const payment =
        webhookData.payload?.payment?.entity;
if (
  !payment ||
  typeof payment.id !== "string" ||
  !payment.id ||
  typeof payment.order_id !== "string" ||
  !payment.order_id ||
  !Number.isSafeInteger(payment.amount) ||
  payment.amount <= 0 ||
  typeof payment.currency !== "string" ||
  payment.currency.toUpperCase() !== "INR" ||
  payment.status !== "captured"
) {
  throw new Error("Invalid payment.captured webhook payload.");
}

      await applyCapturedPayment({
        orderId: payment.order_id,
        paymentId: payment.id,
        amount: payment.amount,
        currency: payment.currency,
      });

   
    }

    // Mark processed only after the business logic succeeds.
    await RazorpayWebhookEvent.updateOne(
      { eventId },
      {
        $set: {
          processed: true,
        },
      },
    );

  const paymentEntity = webhookData.payload?.payment?.entity;
  if (eventName === "payment.captured" && paymentEntity?.email) sendTemplate(paymentEntity.email, "paymentReceipt", paymentEntity.email, `Amount: ${paymentEntity.amount ? paymentEntity.amount / 100 : ""} ${paymentEntity.currency || "INR"}; Payment ID: ${paymentEntity.id || ""}`).catch(() => {});
  if (eventName === "payment.captured" && paymentEntity?.email) sendTemplate(paymentEntity.email, "paymentReceived", paymentEntity.email, `Amount: ${paymentEntity.amount ? paymentEntity.amount / 100 : ""} ${paymentEntity.currency || "INR"}; Payment ID: ${paymentEntity.id || ""}`).catch(() => {});
  if (eventName === "payment.captured" && process.env.ADMIN_EMAIL) sendTemplate(process.env.ADMIN_EMAIL, "adminAlert", "Payment received", `${paymentEntity?.email || "no email"}; Amount: ${paymentEntity?.amount ? paymentEntity.amount / 100 : ""} ${paymentEntity?.currency || "INR"}; Payment ID: ${paymentEntity?.id || ""}`).catch(() => {});
    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error) {
    console.error(
      "RAZORPAY WEBHOOK ERROR:",
      error.stack || error,
    );

    // Return 500 so Razorpay can retry failed processing.
    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
}

module.exports = {
  handleRazorpayWebhook,
};
