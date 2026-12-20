const mongoose = require("mongoose");

const connectDB = require("../config/db");
const env = require("../config/env");

const User = require("../models/User");
const Vendor = require("../models/Vendor");
const VendorOnboarding = require("../models/VendorOnboarding");
const Category = require("../models/Category");
const EventType = require("../models/EventType");
const VendorService = require("../models/VendorService");

async function migrateVendorOnboarding() {
  if (env.NODE_ENV !== "development") {
    throw new Error("This migration can only run in development mode.");
  }

  const publicVendorId = process.argv[2];

  if (!publicVendorId) {
    throw new Error("Please provide your vendor ID. Example: HEV-001");
  }

  await connectDB();

  try {
    const user = await User.findOne({ vendorId: publicVendorId });

    if (!user) {
      throw new Error(`No user found with vendor ID ${publicVendorId}`);
    }

    if (user.role !== "vendor") {
      throw new Error("The selected user is not a vendor.");
    }

    if (user.accountStatus !== "active") {
      throw new Error("The vendor account is not active.");
    }

    const existingVendor = await Vendor.findOne({
      userId: user._id,
    });

    if (existingVendor) {
      throw new Error(
        "A Vendor record already exists for this user. Migration stopped.",
      );
    }
    const existingPublicVendorId = await Vendor.findOne({
      publicVendorId,
    });

    if (existingPublicVendorId) {
      throw new Error(
        "This public Vendor ID is already assigned to another Vendor.",
      );
    }
    const onboarding = await VendorOnboarding.findOne({
      userId: user._id,
    });

    if (!onboarding) {
      throw new Error("Vendor onboarding record not found.");
    }

    if (onboarding.status !== "pending") {
      throw new Error(
        `Expected pending onboarding, found: ${onboarding.status}`,
      );
    }
    // Validate primary category
    if (!onboarding.primaryCategoryId) {
      throw new Error("Primary category is missing.");
    }

    const primaryCategory = await Category.findOne({
      _id: onboarding.primaryCategoryId,
      parentId: null,
      isActive: true,
    });

    if (!primaryCategory) {
      throw new Error("Primary category not found, inactive, or invalid.");
    }

    // Validate subcategories
    const subcategoryIds = onboarding.subcategoryIds || [];

    if (subcategoryIds.length === 0) {
      throw new Error("No subcategories selected.");
    }

    const validSubcategories = await Category.find({
      _id: { $in: subcategoryIds },
      parentId: primaryCategory._id,
      isActive: true,
    });

    if (validSubcategories.length !== subcategoryIds.length) {
      throw new Error(
        "One or more selected subcategories are invalid or inactive.",
      );
    }

    console.log("Category validation passed:", primaryCategory.name);
    console.log(
      "Valid subcategories:",
      validSubcategories.map((category) => category.name),
    );

    // Fetch all active event types compatible with the primary category
    const eventTypes = await EventType.find({
      vendorCategoryIds: primaryCategory._id,
      isActive: true,
    }).select("_id name");

    if (eventTypes.length === 0) {
      throw new Error(
        "No active event types are compatible with this vendor category.",
      );
    }

    // Fetch selected services from the database
    const selectedServiceIds = (onboarding.services || [])
      .filter(
        (service) =>
          service.showOnCustomerPage === true && service.isCustom !== true,
      )
      .map((service) => service.id);

    if (selectedServiceIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      throw new Error("One or more selected service IDs are invalid.");
    }

    const selectedServices = selectedServiceIds.length
      ? await VendorService.find({
          _id: { $in: selectedServiceIds },
          categoryId: primaryCategory._id,
          isActive: true,
        }).select("_id name")
      : [];

    if (selectedServices.length !== new Set(selectedServiceIds).size) {
      throw new Error(
        "One or more selected services are invalid, inactive, or belong to another category.",
      );
    }

    console.log(
      "Compatible event types:",
      eventTypes.map((event) => event.name),
    );

    console.log(
      "Selected database services:",
      selectedServices.map((service) => service.name),
    );
    // Validate required vendor information
    if (!user.vendorId) {
      throw new Error("User vendor ID is missing.");
    }

    if (!onboarding.businessName?.trim()) {
      throw new Error("Business name is missing.");
    }

    if (!onboarding.addressLine?.trim()) {
      throw new Error("Business address is missing.");
    }

    if (!onboarding.city?.trim()) {
      throw new Error("Business city is missing.");
    }

    if (!(onboarding.contactPhone || user.phoneNumber)?.trim()) {
      throw new Error("Contact phone number is missing.");
    }

    if (!onboarding.profilePhoto?.publicId) {
      throw new Error("Profile photo is missing.");
    }

    if (!onboarding.documents?.pan?.publicId) {
      throw new Error("PAN document is missing.");
    }

    console.log("Required vendor information validation passed.");
    // Prepare custom services
    const customServices = (onboarding.services || [])
      .filter((service) => service.isCustom === true)
      .map((service) => ({
        name: service.name,
        showOnCustomerPage: service.showOnCustomerPage,
      }));

    // Prepare documents
    const prepareDocument = (document) => ({
      publicId: document?.publicId || "",
      secureUrl: document?.secureUrl || "",
      originalName: document?.originalName || "",
      uploadedAt: document?.uploadedAt || null,
      status:
        document?.status || (document?.publicId ? "pending" : "not_submitted"),
      rejectionReason: document?.rejectionReason || null,
      reviewedAt: document?.reviewedAt || null,
    });

    // Prepare Vendor data
    const vendorData = {
      userId: user._id,
      publicVendorId: user.vendorId,

      businessName: onboarding.businessName,
      description: onboarding.description || "",

      categoryIds: [primaryCategory._id],

      selectedCategories: [
        {
          categoryId: primaryCategory._id,
          serviceIds: subcategoryIds,
        },
      ],

      selectedVendorServiceIds: selectedServices.map((service) => service._id),

      customServices,

      eventTypeIds: eventTypes.map((event) => event._id),

      contactPhone: onboarding.contactPhone || user.phoneNumber,
      contactEmail: onboarding.contactEmail || user.email,

      whatsapp: onboarding.whatsapp || "",
      website: onboarding.website || "",
      instagram: onboarding.instagram || "",
      facebook: onboarding.facebook || "",

      district: onboarding.district || "",
      pincode: onboarding.pincode || "",
      experienceYears: onboarding.experienceYears || 0,

      location: {
        address: onboarding.addressLine,
        city: onboarding.city,
        state: onboarding.state || "",
        country: "India",
      },

      serviceAreas: onboarding.serviceCities || [],

      profilePhoto: {
        publicId: onboarding.profilePhoto.publicId,
        secureUrl: onboarding.profilePhoto.secureUrl || "",
      },

      documents: {
        pan: prepareDocument(onboarding.documents?.pan),
        gst: prepareDocument(onboarding.documents?.gst),
        businessLicense: prepareDocument(onboarding.documents?.businessLicense),
      },

      portfolioMedia: onboarding.portfolioMedia || [],
      brochures: onboarding.brochures || [],

      startingPrice: onboarding.startingPrice ?? undefined,
      currency: "INR",

      approvalStatus: "approved",
      isActive: true,
      deletedAt: null,
    };

    console.log("Vendor data prepared successfully.");
    // Dry-run preview: no database changes
    // Migration preview

    // Dry-run preview: no database changes
    // Migration preview
    console.log("\n========== VENDOR MIGRATION PREVIEW ==========");

    console.log({
      publicVendorId: vendorData.publicVendorId,
      businessName: vendorData.businessName,
      category: primaryCategory.name,
      subcategories: validSubcategories.map((item) => item.name),
      eventTypes: eventTypes.map((item) => item.name),
      selectedServices: selectedServices.map((item) => item.name),
      customServices: customServices.map((item) => item.name),
      city: vendorData.location.city,
      approvalStatus: vendorData.approvalStatus,
      isActive: vendorData.isActive,
    });

    console.log("==============================================");

    if (process.argv[3] !== "--confirm") {
      console.log("DRY RUN COMPLETE. No Vendor record was created.");
      return;
    }

    // Final duplicate protection
    const duplicateVendor = await Vendor.findOne({
      userId: user._id,
    });

    if (duplicateVendor) {
      throw new Error("Vendor already exists. Migration cancelled.");
    }

    // Create Vendor
    const createdVendor = await Vendor.create(vendorData);

    console.log("\nVENDOR MIGRATION SUCCESSFUL");
    console.log("Vendor ID:", createdVendor.publicVendorId);
    console.log("Approval:", createdVendor.approvalStatus);
    console.log("Active:", createdVendor.isActive);
  } finally {
    await mongoose.disconnect();
  }
}

migrateVendorOnboarding().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exitCode = 1;
});
