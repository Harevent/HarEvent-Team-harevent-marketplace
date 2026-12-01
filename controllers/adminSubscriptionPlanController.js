
const mongoose = require("mongoose");
const SubscriptionPlan = require("../models/SubscriptionPlan");

const {
  adminSubscriptionPlanPriceSchema,
  createSubscriptionPlanSchema,
  updateSubscriptionPlanSchema,
} = require("../validators/adminSubscriptionPlanValidator");

// POST: Create a subscription plan.
async function createSubscriptionPlan(req, res, next) {
  try {
    const validation = createSubscriptionPlanSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan details.",
        errors: validation.error.issues,
      });
    }

    const data = validation.data;

    const existingPlan = await SubscriptionPlan.findOne({
      name: data.name,
    });

    if (existingPlan) {
      return res.status(409).json({
        success: false,
        message: "Subscription plan already exists.",
      });
    }

    const plan = await SubscriptionPlan.create({
      ...data,
      slug: data.name.toLowerCase(),
    });

    return res.status(201).json({
      success: true,
      message: "Subscription plan created successfully.",
      data: plan,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Subscription plan already exists.",
      });
    }

    return next(error);
  }
}

// PATCH: Update supported subscription plan settings.
async function updateSubscriptionPlan(req, res, next) {
  try {
    const { planId } = req.params;

    if (!mongoose.isValidObjectId(planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID.",
      });
    }

    const validation = updateSubscriptionPlanSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan details.",
        errors: validation.error.issues,
      });
    }

    const plan = await SubscriptionPlan.findById(planId);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    const updates = validation.data;

    if (updates.billingPeriod !== undefined) {
      plan.billingPeriod = updates.billingPeriod;
    }

    if (updates.features !== undefined) {
      plan.features = {
        entitlements: updates.features.entitlements ?? {},
        limits: updates.features.limits ?? {},
      };
    }

    if (updates.isActive !== undefined) {
      plan.isActive = updates.isActive;
    }

    await plan.save();

    return res.status(200).json({
      success: true,
      message: "Subscription plan updated successfully.",
      data: plan,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH: Update Gold or Platinum subscription plan price.
async function updateSubscriptionPlanPrice(req, res, next) {
  try {
    const { planId } = req.params;

    if (!mongoose.isValidObjectId(planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID.",
      });
    }

    const validation = adminSubscriptionPlanPriceSchema.safeParse(
      req.body,
    );

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan price.",
        errors: validation.error.issues,
      });
    }

    const plan = await SubscriptionPlan.findById(planId);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    if (!["GOLD", "PLATINUM"].includes(plan.name)) {
      return res.status(400).json({
        success: false,
        message: "Only GOLD and PLATINUM plan prices can be updated.",
      });
    }

    plan.priceAmount = validation.data.priceAmount;
    await plan.save();

    return res.status(200).json({
      success: true,
      message: "Subscription plan price updated successfully.",
      data: {
        _id: plan._id,
        name: plan.name,
        slug: plan.slug,
        priceAmount: plan.priceAmount,
        currency: plan.currency,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createSubscriptionPlan,
  updateSubscriptionPlan,
  updateSubscriptionPlanPrice,
};
