const { sendTemplate } = require("../services/emailService");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const VendorOnboarding = require("../models/VendorOnboarding");
const Category = require("../models/Category");
const VendorService = require("../models/VendorService");
const Vendor = require("../models/Vendor");
const EventType = require("../models/EventType");
const generatePublicId = require("../utils/generatePublicId");
async function registerVendorOnboarding(req, res, next) {
  const {
    fullName,
    businessName,
    serviceCategory,
    primaryCategoryId,
    subcategoryIds,
    city,
    cityCode,
    district,
    districtCode,
    state,
    stateCode,
    password,
  } = req.body;

  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    typeof businessName !== "string" ||
    !businessName.trim() ||
    typeof serviceCategory !== "string" ||
    !serviceCategory.trim() ||
    typeof city !== "string" ||
    !city.trim()
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Full name, business name, service category, and city are required.",
    });
  }
  if (
    !city?.trim() ||
    !cityCode?.trim() ||
    !district?.trim() ||
    !districtCode?.trim() ||
    !state?.trim() ||
    !stateCode?.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Please select a valid city, district and state.",
    });
  }
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters long.",
    });
  }

  const { firebaseUid, phoneNumber, email, emailVerified } = req.firebaseUser;

  if (!emailVerified || !email) {
    return res.status(403).json({
      success: false,
      message: "A verified email address is required.",
    });
  }

  let session;

  try {
    // Validate the selected primary vendor category.
    if (
      typeof primaryCategoryId !== "string" ||
      !mongoose.isValidObjectId(primaryCategoryId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid service category.",
      });
    }

    const primaryCategory = await Category.findOne({
      _id: primaryCategoryId,
      parentId: null,
      isActive: true,
    });

    if (!primaryCategory) {
      return res.status(400).json({
        success: false,
        message: "The selected service category is invalid.",
      });
    }

    // Ensure the category name matches the selected category ID.

    // Validate registration subcategories from the Category collection.
    if (
      !Array.isArray(subcategoryIds) ||
      subcategoryIds.length === 0 ||
      subcategoryIds.some((id) => !mongoose.isValidObjectId(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one valid service.",
      });
    }

    const uniqueSubcategoryIds = [
      ...new Set(subcategoryIds.map((id) => id.toString())),
    ];

    const selectedSubcategories = await Category.find({
      _id: { $in: uniqueSubcategoryIds },
      parentId: primaryCategory._id,
      isActive: true,
    });

    if (selectedSubcategories.length !== uniqueSubcategoryIds.length) {
      return res.status(400).json({
        success: false,
        message:
          "One or more selected services do not belong to this category.",
      });
    }

    if (
      primaryCategory.name.trim().toLowerCase() !==
      serviceCategory.trim().toLowerCase()
    ) {
      return res.status(400).json({
        success: false,
        message: "Service category does not match the selected category ID.",
      });
    }

    // Fetch all active VendorService records for this category.
    const availableServices = await VendorService.find({
      categoryId: primaryCategory._id,
      isActive: true,
    })
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    if (availableServices.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least two active services are required for this category.",
      });
    }

    // Automatically select the first two services.
    const defaultServices = availableServices.map((service, index) => ({
      id: service._id.toString(),
      name: service.name,
      showOnCustomerPage: index < 2,
      isCustom: false,
    }));
    const existingUser = await User.findOne({
      $or: [{ firebaseUid }, { phoneNumber }, { email: email.toLowerCase() }],
    }).select("_id role");

    if (existingUser) {
      if (existingUser.role !== "vendor") {
        return res.status(403).json({
          success: false,
          message: "This identity is already registered with another role.",
        });
      }

      return res.status(409).json({
        success: false,
        message: "A vendor account is already registered with this identity.",
      });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    session = await mongoose.startSession();

    let registeredUser;
    let onboarding;

    await session.withTransaction(async () => {
      const vendorId = await generatePublicId("HEV");

      const [user] = await User.create(
        [
          {
            firebaseUid,
            phoneNumber,
            isPhoneVerified: Boolean(phoneNumber),
            fullName: fullName.trim(),
            email: email.toLowerCase(),
            passwordHash,
            role: "vendor",
            vendorId: vendorId,
            accountStatus: "active",
          },
        ],
        { session },
      );

      const [vendorOnboarding] = await VendorOnboarding.create(
        [
          {
            userId: user._id,
            businessName: businessName.trim(),
            serviceCategory: serviceCategory.trim(),

            primaryCategoryId: primaryCategory._id,

            // Registration selections from Category collection
            subcategoryIds: selectedSubcategories.map((item) => item._id),

            // All active VendorService records.
            // First two are selected by default.
            services: defaultServices,

            // Location selected from the suggestions
            city: city.trim(),
            district: district.trim(),
            state: state.trim(),

            // Optional LGD codes, if your schema supports them
            cityCode: cityCode || "",
            districtCode: districtCode || "",
            stateCode: stateCode || "",

            serviceCities: [city.trim()],
            typicalResponseTime: "Within 6 hours",
            status: "draft",
          },
        ],
        { session },
      );

      registeredUser = user;
      onboarding = vendorOnboarding;
    });

    if (registeredUser.email) sendTemplate(registeredUser.email, "welcome", registeredUser.fullName || "Vendor", onboarding.businessName ? `Business: ${onboarding.businessName}` : "").catch(() => {});
    if (process.env.ADMIN_EMAIL) sendTemplate(process.env.ADMIN_EMAIL, "adminAlert", "New vendor", `${registeredUser.fullName || "Vendor"} (${registeredUser.email || "no email"})${onboarding.businessName ? ` - ${onboarding.businessName}` : ""}`).catch(() => {});
    return res.status(201).json({
      success: true,
      message: "Vendor account created. Login to your profile to continue.",
      data: {
        userId: registeredUser._id,
        vendorId: registeredUser.vendorId,
        onboardingId: onboarding._id,
        fullName: registeredUser.fullName,
        email: registeredUser.email,
        phoneNumber: registeredUser.phoneNumber,
        role: registeredUser.role,
        businessName: onboarding.businessName,
        serviceCategory: onboarding.serviceCategory,
        city: onboarding.city,
        district: onboarding.district,
        state: onboarding.state,
        cityCode: onboarding.cityCode,
        districtCode: onboarding.districtCode,
        stateCode: onboarding.stateCode,
        onboardingStatus: onboarding.status,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account already exists with this email or phone number.",
      });
    }

    return next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

async function saveVendorOnboardingDraft(req, res, next) {
  try {
    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    });

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding profile not found.",
      });
    }

if (!["draft", "rejected", "changes_requested"].includes(onboarding.status)) {
      return res.status(400).json({
        success: false,
        message: "Your application can no longer be edited.",
      });
    }

    const {
      ownerName,
      businessName,
      mobile,
      whatsapp,
      email,
      addressLine,
      addressCity,
      district,
      state,
      pincode,
      cities,
      startingPrice,
      experienceYears,
      description,
      website,
      instagram,
      facebook,
      typicalResponseTime,
    } = req.body;

    // Validate starting price.
    const price = Number(startingPrice);

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid starting price.",
      });
    }

    // Update onboarding draft.
    onboarding.ownerName = ownerName?.trim() || "";
    onboarding.businessName = businessName?.trim() || onboarding.businessName;
    onboarding.contactPhone = mobile?.trim() || "";
    onboarding.contactEmail = email?.trim().toLowerCase() || "";
    onboarding.whatsapp = whatsapp?.trim() || "";

    onboarding.addressLine = addressLine?.trim() || "";
    onboarding.city = addressCity?.trim() || onboarding.city;
    onboarding.district = district?.trim() || onboarding.district;
    onboarding.state = state?.trim() || onboarding.state;
    onboarding.pincode = pincode?.trim() || "";

    if (Array.isArray(cities)) {
      onboarding.serviceCities = cities;
    }

    onboarding.startingPrice = price;
    onboarding.experienceYears = experienceYears?.trim() || "";
    onboarding.description = description?.trim() || "";

    onboarding.website = website?.trim() || "";
    onboarding.instagram = instagram?.trim() || "";
    onboarding.facebook = facebook?.trim() || "";

    if (typicalResponseTime) {
      onboarding.typicalResponseTime = typicalResponseTime;
    }

    // Saving a draft must never submit it for verification.
    await onboarding.save();

    return res.status(200).json({
      success: true,
      message: "Your business details have been saved successfully.",
      data: {
        onboardingId: onboarding._id,
        status: onboarding.status,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function submitVendorOnboarding(req, res, next) {
  try {
    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    });

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding profile not found.",
      });
    }

    if (
      !["draft", "rejected", "changes_requested"].includes(
        onboarding.status
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "This application cannot be submitted in its current status.",
      });
    }

    if (!onboarding.profilePhoto?.publicId) {
      return res.status(400).json({
        success: false,
        message: "Please upload your business profile photo.",
      });
    }

    if (!onboarding.documents?.pan?.publicId) {
      return res.status(400).json({
        success: false,
        message: "Please upload your PAN document.",
      });
    }

    const isResubmission = onboarding.status === "changes_requested";
    const submittedAt = new Date();

    if (!onboarding.submittedAt) {
      onboarding.submittedAt = submittedAt;
    }

    onboarding.lastSubmittedAt = submittedAt;

    if (isResubmission) {
      onboarding.status = "resubmitted";

      onboarding.resubmissionHistory.push({
        submittedAt,
        note: onboarding.requestChangesNote || "",
        requestedFields: onboarding.requestedFields || [],
      });
    } else {
      onboarding.status = "pending";
    }

    await onboarding.save();

    if (process.env.ADMIN_EMAIL) sendTemplate(process.env.ADMIN_EMAIL, "adminAlert", "Vendor application submitted", `${onboarding.fullName || onboarding.businessName || "Vendor"}${onboarding.businessName ? ` - ${onboarding.businessName}` : ""}`).catch(() => {});
    return res.status(200).json({
      success: true,
      message: isResubmission
        ? "Your corrected application has been resubmitted for review."
        : "Your vendor application has been submitted for review.",
      data: {
        onboardingId: onboarding._id,
        status: onboarding.status,
      },
    });
  } catch (error) {
    return next(error);
  }
}


async function getOnboardingServices(req, res, next) {
  try {
    const { categoryId } = req.params;

    if (!mongoose.isValidObjectId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findOne({
      _id: categoryId,
      parentId: null,
      isActive: true,
    }).select("_id name");

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const services = await VendorService.find({
      categoryId: category._id,
      isActive: true,
    })
      .sort({ sortOrder: 1, name: 1 })
      .select("_id name description sortOrder")
      .lean();

    return res.status(200).json({
      success: true,
      category: category.name,
      data: services,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateOnboardingServices(req, res, next) {
  try {
    const { serviceIds } = req.body;

    if (
      !Array.isArray(serviceIds) ||
      serviceIds.some((id) => !mongoose.isValidObjectId(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid service IDs.",
      });
    }

    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    });

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding profile not found.",
      });
    }

    if (!["draft", "rejected"].includes(onboarding.status)) {
      return res.status(400).json({
        success: false,
        message: "Services cannot be changed after submission.",
      });
    }

    // Remove duplicate selected IDs.
    const uniqueIds = [...new Set(serviceIds.map(String))];

    // Resolve the primary category for older onboarding records.
    let primaryCategoryId = onboarding.primaryCategoryId;

    if (!primaryCategoryId) {
      const primaryCategory = await Category.findOne({
        name: onboarding.serviceCategory,
        parentId: null,
        isActive: true,
      }).select("_id");

      if (!primaryCategory) {
        return res.status(400).json({
          success: false,
          message: "Primary vendor category could not be found.",
        });
      }

      primaryCategoryId = primaryCategory._id;

      // Persist the resolved category ID for future requests.
      onboarding.primaryCategoryId = primaryCategoryId;
    }

    // Fetch ALL active catalog services for this vendor's category.
    const availableServices = await VendorService.find({
      categoryId: primaryCategoryId,
      isActive: true,
    })
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    // Ensure every selected ID belongs to this category.
    const availableIds = new Set(
      availableServices.map((service) => service._id.toString()),
    );

    const invalidIds = uniqueIds.filter((id) => !availableIds.has(id));

    if (invalidIds.length > 0) {
      return res.status(400).json({
        success: false,
        message: "One or more selected services are invalid.",
      });
    }

    const selectedIds = new Set(uniqueIds);

    // Save every active service with its selection status.
    onboarding.services = availableServices.map((service) => ({
      id: service._id.toString(),
      name: service.name,
      showOnCustomerPage: selectedIds.has(service._id.toString()),
      isCustom: false,
    }));

    await onboarding.save();

    return res.status(200).json({
      success: true,
      message: "Onboarding services updated successfully.",
      data: onboarding.services,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  registerVendorOnboarding,
  saveVendorOnboardingDraft,
  submitVendorOnboarding,
  updateOnboardingServices,
  getOnboardingServices,
};
