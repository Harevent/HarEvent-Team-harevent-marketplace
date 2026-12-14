const SubscriptionPlan = require("../models/SubscriptionPlan");

// Get all active subscription plans for the public frontend.
async function getSubscriptionPlans(req, res, next) {
  try {
    const plans = await SubscriptionPlan.find({ isActive: true })
      .select(
        "name slug displayPriority priceAmount currency billingPeriod features"
      )
      .sort({ displayPriority: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getSubscriptionPlans,
};