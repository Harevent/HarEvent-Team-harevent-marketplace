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
      User.findById(userId).select("fullName email phoneNumber role vendorId"),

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

    if (!user || !onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding profile not found.",
      });
    }

    // Basic account details are available even before
    // the complete Vendor profile has been created.
    const selectedSubcategories = await Category.find({
      _id: { $in: onboarding.subcategoryIds || [] },
      parentId: onboarding.primaryCategoryId,
      isActive: true,
    })
      .select("name")
      .sort({ name: 1 })
      .lean();
    const profile = {
      vendorId: user.vendorId || "",
<<<<<<< HEAD
      businessName: onboarding.businessName || "",
=======
      businessName: vendor
        ? vendor.businessName || onboarding.businessName || ""
        : onboarding.businessName || "",
>>>>>>> origin/deployment
      ownerName: user.fullName || "",
      category: onboarding.serviceCategory || "",
      subcategories: selectedSubcategories.map((item) => item.name),

      contactNumber: user.phoneNumber || "",
      contactEmail: user.email || "",

<<<<<<< HEAD
      city: onboarding.city || "",
      serviceCities:
        onboarding.serviceCities?.length > 0
=======
      city: vendor?.location?.city || onboarding.city || "",
      serviceCities: vendor
        ? vendor.serviceAreas || []
        : onboarding.serviceCities?.length > 0
>>>>>>> origin/deployment
          ? onboarding.serviceCities
          : onboarding.city
            ? [onboarding.city]
            : [],
<<<<<<< HEAD
      cityCode: onboarding.cityCode || "",

      district: onboarding.district || "",
      districtCode: onboarding.districtCode || "",

      state: onboarding.state || "",
=======
      cityCode: vendor?.location?.cityCode || onboarding.cityCode || "",
      districtCode: vendor?.districtCode || onboarding.districtCode || "",

      district: vendor?.district || onboarding.district || "",

      state: vendor?.location?.state || onboarding.state || "",
>>>>>>> origin/deployment
      stateCode: onboarding.stateCode || "",

      onboardingStatus: onboarding.status || "pending",
      approvalStatus: vendor?.approvalStatus || "pending",

      // Profile completion fields
<<<<<<< HEAD
      description: onboarding.description || "",
      experienceYears: onboarding.experienceYears || "",
      startingPrice: onboarding.startingPrice ?? "",

      addressLine: onboarding.addressLine || "",
      addressCity: onboarding.city || "",
      pincode: onboarding.pincode || "",

      mobile: onboarding.contactPhone || user.phoneNumber || "",
      email: onboarding.contactEmail || user.email || "",
      whatsapp: onboarding.whatsapp || "",

      website: onboarding.website || "",
      instagram: onboarding.instagram || "",
      facebook: onboarding.facebook || "",

      profilePhoto:
        vendor?.profilePhoto?.secureUrl ||
        onboarding.profilePhoto?.secureUrl ||
        "",
=======
      description: vendor
        ? vendor.description || ""
        : onboarding.description || "",
      experienceYears: vendor
        ? vendor.experienceYears || ""
        : onboarding.experienceYears || "",
      startingPrice: vendor
        ? (vendor.startingPrice ?? "")
        : (onboarding.startingPrice ?? ""),
      typicalResponseTime: vendor
        ? vendor.typicalResponseTime || "Within 6 hours"
        : onboarding.typicalResponseTime || "Within 6 hours",

      addressLine: vendor?.location?.address || onboarding.addressLine || "",
      addressCity: vendor?.location?.city || onboarding.city || "",
      pincode: vendor?.pincode || onboarding.pincode || "",

      mobile: onboarding.contactPhone || user.phoneNumber || "",
      email: onboarding.contactEmail || user.email || "",
      whatsapp: vendor ? vendor.whatsapp || "" : onboarding.whatsapp || "",

      website: vendor ? vendor.website || "" : onboarding.website || "",
      instagram: vendor ? vendor.instagram || "" : onboarding.instagram || "",
      facebook: vendor ? vendor.facebook || "" : onboarding.facebook || "",
      profilePhoto: vendor
        ? vendor.profilePhoto?.secureUrl || ""
        : onboarding.profilePhoto?.secureUrl || "",
>>>>>>> origin/deployment

      portfolioMedia: vendor?.portfolioMedia || onboarding.portfolioMedia || [],

      brochures: vendor?.brochures || onboarding.brochures || [],

      documents: vendor?.documents || onboarding.documents || {},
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
