const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const VendorOnboarding = require("../models/VendorOnboarding");
const Category = require("../models/Category");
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
    // Validate the primary category ID
    if (
      typeof primaryCategoryId !== "string" ||
      !/^[0-9a-fA-F]{24}$/.test(primaryCategoryId) ||
      !Array.isArray(subcategoryIds) ||
      subcategoryIds.length === 0 ||
      subcategoryIds.some(
        (id) => typeof id !== "string" || !/^[0-9a-fA-F]{24}$/.test(id),
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid category and at least one service.",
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

    const uniqueSubcategoryIds = [...new Set(subcategoryIds)];

    const selectedSubcategories = await Category.find({
      _id: { $in: uniqueSubcategoryIds },
      parentId: primaryCategoryId,
      isActive: true,
    });

    if (selectedSubcategories.length !== uniqueSubcategoryIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected services are invalid.",
      });
    }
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
      const [user] = await User.create(
        [
          {
            firebaseUid,
            phoneNumber,
            fullName: fullName.trim(),
            email: email.toLowerCase(),
            passwordHash,
            role: "vendor",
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
            subcategoryIds: selectedSubcategories.map((item) => item._id),

            services: selectedSubcategories.map((item) => ({
              id: item._id.toString(),
              name: item.name,
              showOnCustomerPage: true,
              isCustom: false,
            })),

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

    return res.status(201).json({
      success: true,
      message:
        "Vendor account created. Complete your business profile to continue.",
      data: {
        userId: registeredUser._id,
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

    if (!["draft", "rejected"].includes(onboarding.status)) {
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

    onboarding.status = "pending";
    await onboarding.save();

    return res.status(200).json({
      success: true,
      message: "Your vendor application has been submitted for review.",
      data: {
        onboardingId: onboarding._id,
        status: onboarding.status,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { registerVendorOnboarding, submitVendorOnboarding };
