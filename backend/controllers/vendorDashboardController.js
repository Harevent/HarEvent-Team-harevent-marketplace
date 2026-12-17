const User = require("../models/User");
const Vendor = require("../models/Vendor");
const VendorOnboarding = require("../models/VendorOnboarding");
const Category = require("../models/Category");
const Enquiry = require("../models/Enquiry");
const VendorSubscription = require("../models/VendorSubscription");

const ENQUIRY_STATUSES = [
  "pending",
  "viewed",
  "accepted",
  "rejected",
  "cancelled",
];

async function getVendorDashboard(req, res, next) {
  try {
    const { userId, vendorId } = req.user;

    const [user, onboarding, vendor] = await Promise.all([
      User.findById(userId).select("fullName email phoneNumber role"),

      VendorOnboarding.findOne({ userId }).lean(),

      vendorId
        ? Vendor.findOne({
            _id: vendorId,
            userId,
            deletedAt: null,
          }).lean()
        : Promise.resolve(null),
    ]);
    // Support older onboarding records without primaryCategoryId.
    if (onboarding && !onboarding.primaryCategoryId) {
      const primaryCategory = await Category.findOne({
        name: onboarding.serviceCategory,
        parentId: null,
        isActive: true,
      })
        .select("_id")
        .lean();

      onboarding.primaryCategoryId = primaryCategory?._id?.toString() || null;
    }

    const subcategoryIds =
      onboarding?.subcategoryIds?.map((id) => id.toString()) || [];
    const subcategories =
      subcategoryIds.length > 0
        ? await Category.find({
            _id: { $in: subcategoryIds },
            isActive: true,
          })
            .select("name")
            .lean()
        : [];

    if (!user || !onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding profile not found.",
      });
    }

    // Basic account details are available even before
    // the complete Vendor profile has been created.
    const profile = {
      businessName: onboarding.businessName || "",
      ownerName: user.fullName || "",
      category: onboarding.serviceCategory || "",
      subcategories: subcategories.map((subcategory) => subcategory.name),

      contactNumber: user.phoneNumber || "",
      contactEmail: user.email || "",

      city: onboarding.city || "",
      serviceCities:
        onboarding.serviceCities?.length > 0
          ? onboarding.serviceCities
          : onboarding.city
            ? [onboarding.city]
            : [],
      cityCode: onboarding.cityCode || "",

      district: onboarding.district || "",
      districtCode: onboarding.districtCode || "",

      state: onboarding.state || "",
      stateCode: onboarding.stateCode || "",

      onboardingStatus: onboarding.status || "pending",
      approvalStatus: vendor?.approvalStatus || "pending",
    };

    const enquiryCounts = await Promise.all(
      ENQUIRY_STATUSES.map((status) =>
        vendorId
          ? Enquiry.countDocuments({ vendorId, status })
          : Promise.resolve(0),
      ),
    );

    const enquiries = Object.fromEntries(
      ENQUIRY_STATUSES.map((status, index) => [status, enquiryCounts[index]]),
    );

    enquiries.total = enquiryCounts.reduce((total, count) => total + count, 0);

    const subscription = vendorId
      ? await VendorSubscription.findOne({
          vendorId,
          status: "active",
        })
          .select(
            "planId selectedCategoryIds finalAmount status startsAt expiresAt createdAt",
          )
          .populate({
            path: "planId",
            select: "name slug priceAmount currency billingPeriod features",
          })
          .lean()
      : null;

    return res.status(200).json({
      success: true,
      data: {
        profile,
        onboarding,
        vendor,
        enquiries,
        subscription: subscription || null,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getVendorDashboard,
};
