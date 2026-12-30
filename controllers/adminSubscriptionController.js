
const mongoose = require("mongoose");
const VendorSubscription = require("../models/VendorSubscription");
const {
  adminSubscriptionStatusSchema,
} = require("../validators/adminSubscriptionStatusValidator");

const SUBSCRIPTION_STATUSES = [
  "pending",
  "active",
  "expired",
  "cancelled",
];

// GET: List all vendor subscriptions for admins.
async function getAllSubscriptions(req, res, next) {
  try {
    const {
      status,
      page = 1,
      limit = 10,
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      (status !== undefined &&
        !SUBSCRIPTION_STATUSES.includes(status)) ||
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status or pagination parameters.",
      });
    }

    const filter = {};

    if (status !== undefined) {
      filter.status = status;
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [subscriptions, total] = await Promise.all([
      VendorSubscription.find(filter)
        .select("-__v")
        .populate({
          path: "vendorId",
          select: "publicVendorId businessName approvalStatus userId",
          populate: {
            path: "userId",
            select: "fullName phoneNumber email",
          },
        })
        .populate(
          "planId",
          "name slug priceAmount currency billingPeriod",
        )
        .populate(
          "selectedCategoryIds",
          "name slug",
        )
        .populate(
          "priceBreakdown.categoryId",
          "name slug",
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      VendorSubscription.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: subscriptions.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: subscriptions,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH: Admin manually updates a vendor subscription's status and dates.
async function updateSubscriptionStatus(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const validation = adminSubscriptionStatusSchema.safeParse(
      req.body,
    );

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription status or dates.",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const { status, startsAt, expiresAt } = validation.data;

    const subscription = await VendorSubscription.findByIdAndUpdate(
      id,
      {
        $set: {
          status,
          startsAt: new Date(startsAt),
          expiresAt: new Date(expiresAt),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subscription status updated successfully.",
      data: subscription,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "This vendor already has an active subscription.",
      });
    }

    return next(error);
  }
}

module.exports = {
  getAllSubscriptions,
  updateSubscriptionStatus,
};
