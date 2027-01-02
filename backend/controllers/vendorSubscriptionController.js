const { sendTemplate } = require("../services/emailService");

const crypto = require("crypto");
const Razorpay = require("razorpay");

const Vendor = require("../models/Vendor");
const Category = require("../models/Category");
const SubscriptionPlan = require("../models/SubscriptionPlan");
const PackageCategoryPrice = require("../models/PackageCategoryPrice");
const VendorSubscription = require("../models/VendorSubscription");
const {
  applyCapturedPayment,
  syncVendorSubscriptions,
} = require("../services/subscriptionPaymentService");
const {
  vendorSubscriptionSchema,
} = require("../validators/vendorSubscriptionValidator");

let razorpayClient;

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;


  if (!keyId || !keySecret) {
    throw new Error("Razorpay API credentials are not configured.");
  }

  if (!razorpayClient) {
    razorpayClient = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayClient;
}

function verifyCheckoutSignature(orderId, paymentId, signature) {
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string" ||
    !/^[a-fA-F0-9]{64}$/.test(signature)
  ) {
    return false;
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!secret) {
    throw new Error("Razorpay API credentials are not configured.");
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest();

  const received = Buffer.from(signature, "hex");

  return (
    expected.length === received.length &&
    crypto.timingSafeEqual(expected, received)
  );
}

// Get the authenticated vendor's active subscription.
async function getMySubscription(req, res, next) {
  try {
    const { vendorId } = req.user;

    if (!vendorId) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }
    await syncVendorSubscriptions(vendorId);
    const subscription = await VendorSubscription.findOne({
      vendorId,
      status: "active",
    })
      .select(
        "planId selectedCategoryIds priceBreakdown finalAmount status startsAt expiresAt paymentId paymentStatus createdAt",
      )
      .populate({
        path: "planId",
        select: "name slug priceAmount currency billingPeriod features",
      })
      .lean();

    return res.status(200).json({
      success: true,
      data: subscription || null,
    });
  } catch (error) {
    return next(error);
  }
}

// Get category-specific membership pricing for the authenticated vendor.
async function getMySubscriptionPricing(req, res, next) {
  try {
    const { userId, vendorId } = req.user;

    if (!userId || !vendorId) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const vendor = await Vendor.findOne({
      _id: vendorId,
      userId,
      deletedAt: null,
    })
      .select("categoryIds")
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    if (!Array.isArray(vendor.categoryIds) || vendor.categoryIds.length !== 1) {
      return res.status(409).json({
        success: false,
        message:
          "Your vendor profile must have exactly one registered main category to calculate membership pricing.",
      });
    }

    const category = await Category.findOne({
      _id: vendor.categoryIds[0],
      parentId: null,
      isActive: true,
    })
      .select("_id name")
      .lean();

    if (!category) {
      return res.status(404).json({
        success: false,
        message:
          "Your registered main category could not be found or is inactive.",
      });
    }

    const plans = await SubscriptionPlan.find({
      isActive: true,
    })
      .select("_id name slug displayPriority currency billingPeriod features")
      .sort({ displayPriority: 1 })
      .lean();

    if (!plans.length) {
      return res.status(404).json({
        success: false,
        message: "No active membership plans are available.",
      });
    }

    const prices = await PackageCategoryPrice.find({
      categoryId: category._id,
      planId: { $in: plans.map((plan) => plan._id) },
      isActive: true,
    })
      .select("planId amount currency")
      .lean();

    const priceByPlanId = new Map(
      prices.map((price) => [String(price.planId), price]),
    );

    const missingPlans = plans.filter(
      (plan) => !priceByPlanId.has(String(plan._id)),
    );

    if (missingPlans.length) {
      return res.status(409).json({
        success: false,
        message: `Pricing is not configured for ${category.name} for these plans: ${missingPlans
          .map((plan) => plan.name)
          .join(", ")}.`,
      });
    }

    const data = {
      category: {
        id: category._id,
        name: category.name,
      },
      plans: plans.map((plan) => {
        const price = priceByPlanId.get(String(plan._id));

        return {
          _id: plan._id,
          name: plan.name,
          slug: plan.slug,
          displayPriority: plan.displayPriority,
          amount: price.amount,
          currency: price.currency,
          billingPeriod: plan.billingPeriod,
          features: plan.features,
        };
      }),
    };

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return next(error);
  }
}

// Create a Razorpay order using the vendor's saved category and DB price.
async function createMySubscription(req, res, next) {
  let subscription;

  try {
    const validation = vendorSubscriptionSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription request.",
        errors: validation.error.issues,
      });
    }

    const { planId, selectedCategoryIds } = validation.data;
    const { userId, vendorId } = req.user;

    if (!userId || !vendorId) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const vendor = await Vendor.findOne({
      _id: vendorId,
      userId,
      deletedAt: null,
    })
      .select("categoryIds")
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    if (!Array.isArray(vendor.categoryIds) || vendor.categoryIds.length !== 1) {
      return res.status(409).json({
        success: false,
        message:
          "Your vendor profile must have exactly one registered main category.",
      });
    }

    const registeredCategoryId = String(vendor.categoryIds[0]);

    if (
      selectedCategoryIds.length !== 1 ||
      String(selectedCategoryIds[0]) !== registeredCategoryId
    ) {
      return res.status(400).json({
        success: false,
        message:
          "The selected category must match your registered main category.",
      });
    }

    const category = await Category.findOne({
      _id: vendor.categoryIds[0],
      parentId: null,
      isActive: true,
    })
      .select("_id name")
      .lean();

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Your registered primary category is invalid or inactive.",
      });
    }

    const plan = await SubscriptionPlan.findOne({
      _id: planId,
      isActive: true,
    }).lean();

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found or inactive.",
      });
    }

    if (!["GOLD", "PLATINUM"].includes(plan.name)) {
      return res.status(400).json({
        success: false,
        message:
          "Razorpay checkout is only available for GOLD and PLATINUM plans.",
      });
    }

    if (!["monthly", "yearly"].includes(plan.billingPeriod)) {
      return res.status(409).json({
        success: false,
        message:
          "This paid plan must have a monthly or yearly billing period.",
      });
    }

    const priceRecord = await PackageCategoryPrice.findOne({
      planId: plan._id,
      categoryId: category._id,
      isActive: true,
    }).lean();

    if (!priceRecord) {
      return res.status(409).json({
        success: false,
        message:
          "Pricing is not configured for this plan and your registered category.",
      });
    }

    const amount = Number(priceRecord.amount);
    const currency = String(priceRecord.currency || "INR").toUpperCase();

    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      currency !== "INR"
    ) {
      return res.status(409).json({
        success: false,
        message: "The configured membership price is invalid.",
      });
    }

    const amountInPaise = amount * 100;

    if (!Number.isSafeInteger(amountInPaise)) {
      return res.status(409).json({
        success: false,
        message: "The configured membership price is too large.",
      });
    }

    // Create the immutable purchase-price snapshot.
    subscription = await VendorSubscription.create({
      vendorId,
      planId: plan._id,
      selectedCategoryIds: [category._id],
      priceBreakdown: [
        {
          categoryId: category._id,
          amount,
          currency,
        },
      ],
      finalAmount: amount,
      status: "pending",
      paymentStatus: "created",
    });

    const razorpay = getRazorpayClient();

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency,
      receipt: `subscription_${subscription._id}`,
      notes: {
        subscriptionId: String(subscription._id),
        vendorId: String(vendorId),
        planName: plan.name,
      },
    });

    subscription.razorpayOrderId = order.id;
    await subscription.save();

    return res.status(201).json({
      success: true,
      message: "Razorpay order created successfully.",
      data: {
        subscriptionId: String(subscription._id),
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        planName: plan.name,
        categoryName: category.name,
        description: `${plan.name} membership for ${category.name}`,
      },
    });
 } catch (error) {
  console.error("CREATE SUBSCRIPTION ORDER ERROR");
  console.error("Status:", error.statusCode);
  console.error("Code:", error.error?.code);
  console.error("Description:", error.error?.description);
  console.error("Reason:", error.error?.reason);
  console.error("Source:", error.error?.source);
  console.error("Step:", error.error?.step);
  console.error("Metadata:", error.error?.metadata);
  console.error("Message:", error.message);
  console.error("Stack:", error.stack);

  if (subscription && !subscription.razorpayOrderId) {
    try {
      subscription.status = "cancelled";
      subscription.paymentStatus = "failed";
      await subscription.save();
    } catch (saveError) {
      console.error("Could not mark failed Razorpay order:", saveError);
    }
  }

  return next(error);
}
}

// Verify a successful Razorpay checkout and activate or schedule the plan.

async function verifyMySubscriptionPayment(req, res, next) {
  try {
    const { vendorId } = req.user;

    if (!vendorId) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    } = req.body || {};

    if (
      typeof orderId !== "string" ||
      typeof paymentId !== "string" ||
      typeof signature !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay payment verification details.",
      });
    }

    if (!verifyCheckoutSignature(orderId, paymentId, signature)) {
      return res.status(400).json({
        success: false,
        message: "Razorpay payment signature verification failed.",
      });
    }
    await syncVendorSubscriptions(vendorId);
    const subscription = await VendorSubscription.findOne({
      vendorId,
      razorpayOrderId: orderId,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription order not found.",
      });
    }

    // Handle repeated payment verification safely.
    // Handle repeated payment verification safely.
if (
  subscription.paymentStatus === "paid" &&
  subscription.paymentId === paymentId
) {
  return res.status(200).json({
    success: true,
    message:
      subscription.status === "scheduled"
        ? "Payment verified. Your subscription is scheduled."
        : subscription.status === "active"
          ? "Payment verified. Your subscription is active."
          : `Payment verified. Subscription status: ${subscription.status}.`,
    data: {
      subscriptionId: String(subscription._id),
      status: subscription.status,
      startsAt: subscription.startsAt,
      expiresAt: subscription.expiresAt,
    },
  });
}

    if (
      subscription.status !== "pending" ||
      !["created", "pending"].includes(subscription.paymentStatus)
    ) {
      return res.status(409).json({
        success: false,
        message: "This subscription order can no longer be verified.",
      });
    }

    const expectedAmount = subscription.finalAmount * 100;

    if (
      !Number.isSafeInteger(expectedAmount) ||
      expectedAmount <= 0
    ) {
      return res.status(409).json({
        success: false,
        message: "Invalid subscription payment amount.",
      });
    }

   
const razorpay = getRazorpayClient();
const payment = await razorpay.payments.fetch(paymentId);

if (
  String(payment.order_id) !== orderId ||
  Number(payment.amount) !== expectedAmount ||
  String(payment.currency).toUpperCase() !==
    String(
      subscription.priceBreakdown[0]?.currency || "INR",
    ).toUpperCase() ||
  payment.status !== "captured"
) {
  return res.status(409).json({
    success: false,
    message: "Razorpay payment verification failed.",
  });
}

    // Apply the verified payment and activate or schedule the plan.
    const result = await applyCapturedPayment({
      orderId,
      paymentId,
      amount: payment.amount,
      currency: payment.currency,
    });

    const updatedSubscription = result.subscription;

    if (req.user?.email) sendTemplate(req.user.email, "paymentReceipt", req.user.fullName || req.user.name || "Vendor", `Amount: ${payment?.amount ? payment.amount / 100 : 0} ${payment?.currency || "INR"}; Plan: ${updatedSubscription?.planName || ""}; Payment ID: ${paymentId}`).catch(() => {});
    if (req.user?.email) sendTemplate(req.user.email, "paymentReceived", req.user.fullName || req.user.name || "Vendor", `Amount: ${payment?.amount ? payment.amount / 100 : 0} ${payment?.currency || "INR"}; Payment ID: ${paymentId}`).catch(() => {});
    if (process.env.ADMIN_EMAIL) sendTemplate(process.env.ADMIN_EMAIL, "adminAlert", "Payment received", `${req.user?.fullName || req.user?.name || "Vendor"} (${req.user?.email || "no email"}); Amount: ${payment?.amount ? payment.amount / 100 : 0} ${payment?.currency || "INR"}; Payment ID: ${paymentId}`).catch(() => {});
    return res.status(200).json({
      success: true,
      message:
        updatedSubscription.status === "scheduled"
          ? "Payment verified."
          : "Payment verified.",
      data: {
        subscriptionId: String(updatedSubscription._id),
        status: updatedSubscription.status,
        startsAt: updatedSubscription.startsAt,
        expiresAt: updatedSubscription.expiresAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}


module.exports = {
  getMySubscription,
  getMySubscriptionPricing,
  createMySubscription,
  verifyMySubscriptionPayment,
};
