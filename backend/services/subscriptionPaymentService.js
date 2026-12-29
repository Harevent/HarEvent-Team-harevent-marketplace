
const Vendor = require("../models/Vendor");
const VendorSubscription = require("../models/VendorSubscription");
const SubscriptionPlan = require("../models/SubscriptionPlan");

// Add one billing period without overflowing month-end dates.
function addBillingPeriod(startDate, billingPeriod) {
  const result = new Date(startDate);
  const originalDay = result.getUTCDate();

  if (billingPeriod === "monthly") {
    result.setUTCDate(1);
    result.setUTCMonth(result.getUTCMonth() + 1);
  } else if (billingPeriod === "yearly") {
    const originalMonth = result.getUTCMonth();

    result.setUTCDate(1);
    result.setUTCFullYear(result.getUTCFullYear() + 1);
    result.setUTCMonth(originalMonth);
  } else {
    throw new Error("Invalid paid subscription billing period.");
  }

  const lastDay = new Date(
    Date.UTC(
      result.getUTCFullYear(),
      result.getUTCMonth() + 1,
      0,
    ),
  ).getUTCDate();

  result.setUTCDate(Math.min(originalDay, lastDay));
  return result;
}

// Serialize subscription writes for one vendor inside a transaction.
async function acquireVendorLock(vendorId, session) {
  const result = await Vendor.updateOne(
    { _id: vendorId },
    { $inc: { subscriptionLockVersion: 1 } },
    { session },
  );

  if (result.matchedCount !== 1) {
    throw new Error("Vendor profile not found while processing subscription.");
  }
}

// Apply a Razorpay-confirmed payment exactly once.
async function applyCapturedPayment({
  orderId,
  paymentId,
  amount,
  currency,
}) {
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    !orderId ||
    !paymentId
  ) {
    throw new Error("Invalid Razorpay order or payment ID.");
  }

  // Find the vendor ID so the transaction can acquire its lock.
  const initialSubscription = await VendorSubscription.findOne({
    razorpayOrderId: orderId,
  })
    .select("vendorId")
    .lean();

  if (!initialSubscription) {
    throw new Error("Subscription for this Razorpay order was not found.");
  }

  const session = await Vendor.startSession();
  let result;

  try {
    await session.withTransaction(
      async () => {
        // This write serializes concurrent subscription operations
        // for this vendor. MongoDB retries write-conflict transactions.
        await acquireVendorLock(initialSubscription.vendorId, session);

        const subscription = await VendorSubscription.findOne({
          razorpayOrderId: orderId,
          vendorId: initialSubscription.vendorId,
        }).session(session);

        if (!subscription) {
          throw new Error("Subscription for this Razorpay order was not found.");
        }

        const expectedAmount = subscription.finalAmount * 100;
        if (
  !Number.isSafeInteger(expectedAmount) ||
  expectedAmount <= 0
) {
  throw new Error("Invalid subscription payment amount.");
}
        const expectedCurrency = String(
          subscription.priceBreakdown[0]?.currency || "INR",
        ).toUpperCase();

        if (
          !Number.isSafeInteger(Number(amount)) ||
          Number(amount) !== expectedAmount ||
          String(currency).toUpperCase() !== expectedCurrency
        ) {
          throw new Error(
            "Captured payment does not match the subscription amount or currency.",
          );
        }

        // A checkout callback and webhook may report the same payment.
        if (subscription.paymentStatus === "paid") {
          if (subscription.paymentId !== paymentId) {
            throw new Error(
              "This subscription has already been paid using another payment.",
            );
          }

          result = {
            subscription,
            alreadyProcessed: true,
          };

          return;
        }

        if (
          subscription.status !== "pending" ||
          !["created", "pending"].includes(subscription.paymentStatus)
        ) {
          throw new Error("This subscription is not awaiting payment.");
        }

        const plan = await SubscriptionPlan.findById(subscription.planId)
          .select("billingPeriod")
          .session(session)
          .lean();

        if (!plan || !["monthly", "yearly"].includes(plan.billingPeriod)) {
          throw new Error("The subscription billing period is invalid.");
        }

        const now = new Date();

        const existingSubscriptions = await VendorSubscription.find({
          vendorId: subscription.vendorId,
          status: { $in: ["active", "scheduled"] },
          _id: { $ne: subscription._id },
        })
          .select("_id status startsAt expiresAt")
          .session(session)
          .lean();



        // An expired active subscription is safe to close below.
        // An active subscription without an expiry is not.
        const unboundedActive = existingSubscriptions.find(
          (item) => item.status === "active" && !item.expiresAt,
        );

        if (unboundedActive) {
          throw new Error(
            "The existing active subscription has no expiry date. Contact support.",
          );
        }

        const invalidScheduled = existingSubscriptions.find(
          (item) => item.status === "scheduled" && !item.expiresAt,
        );

        if (invalidScheduled) {
          throw new Error(
            "An existing scheduled subscription has no expiry date. Contact support.",
          );
        }

        const latestSubscription = existingSubscriptions
          .filter(
            (item) =>
              item.expiresAt &&
              new Date(item.expiresAt).getTime() > now.getTime(),
          )
          .sort(
            (a, b) =>
              new Date(b.expiresAt).getTime() -
              new Date(a.expiresAt).getTime(),
          )[0];

        const startsAt = latestSubscription
          ? new Date(latestSubscription.expiresAt)
          : now;

        const expiresAt = addBillingPeriod(startsAt, plan.billingPeriod);

        // Expire old active subscriptions before activating a new one.
        await VendorSubscription.updateMany(
          {
            vendorId: subscription.vendorId,
            status: "active",
            expiresAt: { $lte: now },
          },
          {
            $set: { status: "expired" },
          },
          { session },
        );

        const nextStatus =
          startsAt.getTime() > now.getTime() ? "scheduled" : "active";

        const updatedSubscription =
          await VendorSubscription.findOneAndUpdate(
            {
              _id: subscription._id,
              status: "pending",
              paymentStatus: { $in: ["created", "pending"] },
            },
            {
              $set: {
                paymentId,
                paymentStatus: "paid",
                startsAt,
                expiresAt,
                status: nextStatus,
              },
            },
            {
              new: true,
              runValidators: true,
              session,
            },
          );

        if (!updatedSubscription) {
          throw new Error(
            "Subscription payment was already processed or is no longer pending.",
          );
        }

        result = {
          subscription: updatedSubscription,
          alreadyProcessed: false,
        };
      },
      {
        readConcern: { level: "snapshot" },
        writeConcern: { w: "majority" },
        readPreference: "primary",
      },
    );

    return result;
  } finally {
    await session.endSession();
  }
}

// Expire ended subscriptions and activate a due scheduled subscription.
// Call this before returning subscription status to the vendor.
async function syncVendorSubscriptions(vendorId) {
  if (!vendorId) {
    throw new Error("Vendor ID is required to synchronize subscriptions.");
  }

  const session = await Vendor.startSession();
  let activeSubscription = null;

  try {
    await session.withTransaction(
  async () => {
    // Reset this value whenever the transaction callback is retried.
    activeSubscription = null;

    await acquireVendorLock(vendorId, session);

    const now = new Date();

        // Expire any active subscription whose period has ended.
        await VendorSubscription.updateMany(
          {
            vendorId,
            status: "active",
            expiresAt: { $lte: now },
          },
          {
            $set: { status: "expired" },
          },
          { session },
        );

        // Promote the earliest due scheduled subscription.
        // If a scheduled period has already ended, expire it and
        // continue to the next scheduled subscription.
        for (let attempt = 0; attempt < 100; attempt += 1) {
          const scheduled = await VendorSubscription.findOne({
            vendorId,
            status: "scheduled",
            startsAt: { $lte: now },
          })
            .sort({ startsAt: 1, createdAt: 1 })
            .session(session);

          if (!scheduled) {
            break;
          }

          if (!scheduled.expiresAt) {
            throw new Error(
              "A scheduled subscription has no expiry date. Contact support.",
            );
          }

          if (scheduled.expiresAt <= now) {
            scheduled.status = "expired";
            await scheduled.save({ session });
            continue;
          }

          const existingActive = await VendorSubscription.findOne({
  vendorId,
  status: "active",
  expiresAt: { $gt: now },
  _id: { $ne: scheduled._id },
})
  .session(session);

if (existingActive) {
  throw new Error(
    "Cannot activate a scheduled subscription while another subscription is active.",
  );
}

          scheduled.status = "active";
          await scheduled.save({ session });
          activeSubscription = scheduled;
          break;
        }

        if (!activeSubscription) {
          activeSubscription = await VendorSubscription.findOne({
            vendorId,
            status: "active",
            expiresAt: { $gt: now },
          })
            .sort({ expiresAt: -1 })
            .session(session);
        }
      },
      {
        readConcern: { level: "snapshot" },
        writeConcern: { w: "majority" },
        readPreference: "primary",
      },
    );

    return activeSubscription;
  } finally {
    await session.endSession();
  }
}

module.exports = {
  applyCapturedPayment,
  syncVendorSubscriptions,
};
