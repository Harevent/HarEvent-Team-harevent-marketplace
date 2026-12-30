
const Vendor = require("../models/Vendor");
const Category = require("../models/Category");
const SubscriptionPlan = require("../models/SubscriptionPlan");
const VendorSubscription = require("../models/VendorSubscription");

const {
  vendorSubscriptionSchema,
} = require("../validators/vendorSubscriptionValidator");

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

    const subscription = await VendorSubscription.findOne({
      vendorId,
      status: "active",
    })
      .select(
        "planId selectedCategoryIds priceBreakdown finalAmount status startsAt expiresAt paymentId createdAt",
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

// Create a pending subscription purchase request.
async function createMySubscription(req, res, next) {
  try {
    // Validate the request body.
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

    // Never accept vendor identity from the request body.
    if (!vendorId || !userId) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    // Confirm that the vendor profile belongs to the authenticated user.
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

    // Only allow categories associated with this vendor.
    const vendorCategoryIds = new Set(
      (vendor.categoryIds || []).map((id) => String(id)),
    );

    const hasUnownedCategory = selectedCategoryIds.some(
      (id) => !vendorCategoryIds.has(id),
    );

    if (hasUnownedCategory) {
      return res.status(400).json({
        success: false,
        message: "One or more selected categories do not belong to this vendor.",
      });
    }

    // Confirm that the requested plan exists and is active.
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

    // Confirm that all selected categories are active main categories.
    const activeCategories = await Category.find({
      _id: { $in: selectedCategoryIds },
      parentId: null,
      isActive: true,
    })
      .select("_id")
      .lean();

    if (activeCategories.length !== selectedCategoryIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected categories are invalid or inactive.",
      });
    }

    // Paid-plan pricing must not be guessed.
    // Wait for the confirmed pricing formula before creating a paid purchase.
    if (plan.name !== "BASIC") {
      return res.status(409).json({
        success: false,
        message:
          "Pricing for this plan has not yet been configured for subscription purchase.",
      });
    }

    // BASIC is explicitly free in the SubscriptionPlan model.
    const priceBreakdown = selectedCategoryIds.map((categoryId) => ({
      categoryId,
      amount: 0,
      currency: plan.currency || "INR",
    }));

    // Create a pending record only.
    // Payment verification will be handled separately.
    const subscription = await VendorSubscription.create({
      vendorId,
      planId: plan._id,
      selectedCategoryIds,
      priceBreakdown,
      finalAmount: 0,
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Subscription request created successfully. Payment is pending.",
      data: subscription,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getMySubscription,
  createMySubscription,
};
