const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const User = require("../models/User");
const Vendor = require("../models/Vendor");
const VendorOnboarding = require("../models/VendorOnboarding");
const Category = require("../models/Category");
const EventType = require("../models/EventType");

const {
  vendorRegistrationSchema,
  vendorUpdateSchema,
} = require("../validators/vendorValidator");

async function registerVendor(req, res, next) {
  // 1. Validate the registration request.
  const validation = vendorRegistrationSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid vendor registration details.",
      errors: validation.error.issues,
    });
  }

  const {
    fullName,
    email,
    businessName,
    description,
    categoryIds,
    selectedCategories = [],
    eventTypeIds,
    contactPhone,
    contactEmail,
    location,
    serviceAreas = [],
    startingPrice,
  } = validation.data;

  // 2. Use identity verified by Firebase middleware.
  const { firebaseUid, phoneNumber } = req.firebaseUser;

  let session;

  try {
    // 3. Check whether the Firebase UID or phone already exists.
    const existingUsers = await User.find({
      $or: [{ firebaseUid }, { phoneNumber }],
    }).select("role");

    // 4. Prevent registration with an identity belonging to another role.
    const hasDifferentRole = existingUsers.some(
      (user) => user.role === "customer" || user.role === "admin",
    );

    if (hasDifferentRole) {
      return res.status(403).json({
        success: false,
        message: "This identity is already registered with a different role.",
      });
    }

    // 5. Prevent duplicate vendor registration.
    const vendorAlreadyExists = existingUsers.some(
      (user) => user.role === "vendor",
    );

    if (vendorAlreadyExists) {
      return res.status(409).json({
        success: false,
        message: "Vendor account is already registered.",
      });
    }

    // 6. Validate that all selected categories are active main categories.
    const categories = await Category.find({
      _id: { $in: categoryIds },
      parentId: null,
      isActive: true,
    }).select("_id");

    if (categories.length !== categoryIds.length) {
      return res.status(400).json({
        success: false,
        message:
          "One or more selected vendor categories are invalid or inactive.",
      });
    }

    // 7. Validate that all selected event types are active.
    const eventTypes = await EventType.find({
      _id: { $in: eventTypeIds },
      isActive: true,
    }).select("_id vendorCategoryIds");

    if (eventTypes.length !== eventTypeIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected event types are invalid or inactive.",
      });
    }

    // 8. Check category compatibility across the selected event types.
    const allowedCategoryIds = new Set(
      eventTypes.flatMap((eventType) =>
        eventType.vendorCategoryIds.map((id) => id.toString()),
      ),
    );

    const incompatibleCategoryIds = categoryIds.filter(
      (id) => !allowedCategoryIds.has(id),
    );

    if (incompatibleCategoryIds.length > 0) {
      return res.status(400).json({
        success: false,
        message:
          "One or more selected vendor categories are not available for the selected event types.",
        incompatibleCategoryIds,
      });
    }

    // 9. Validate selected service/category relationships.
    const selectedCategoryIds = new Set();

    for (const selection of selectedCategories) {
      if (!categoryIds.includes(selection.categoryId)) {
        return res.status(400).json({
          success: false,
          message:
            "Each selected service category must also be included in categoryIds.",
        });
      }

      if (selectedCategoryIds.has(selection.categoryId)) {
        return res.status(400).json({
          success: false,
          message: "Duplicate selected service categories are not allowed.",
        });
      }

      selectedCategoryIds.add(selection.categoryId);
    }

    const serviceChecks = selectedCategories.flatMap((selection) =>
      selection.serviceIds.map((serviceId) => ({
        serviceId,
        categoryId: selection.categoryId,
      })),
    );

    if (serviceChecks.length > 0) {
      const serviceIds = serviceChecks.map((service) => service.serviceId);

      const services = await Category.find({
        _id: { $in: serviceIds },
        isActive: true,
      }).select("_id parentId");

      const validServices = new Map(
        services.map((service) => [
          service._id.toString(),
          service.parentId?.toString(),
        ]),
      );

      const hasInvalidService = serviceChecks.some(
        ({ serviceId, categoryId }) =>
          validServices.get(serviceId) !== categoryId,
      );

      if (hasInvalidService) {
        return res.status(400).json({
          success: false,
          message:
            "One or more selected services are invalid, inactive, or do not belong to their selected category.",
        });
      }
    }

    // 10. Create User and Vendor records in one transaction.
    session = await mongoose.startSession();

    let registeredUser;
    let registeredVendor;

    await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            firebaseUid,
            phoneNumber,
            fullName,
            ...(email ? { email } : {}),
            role: "vendor",
            accountStatus: "active",
          },
        ],
        { session },
      );

      const [vendor] = await Vendor.create(
        [
          {
            userId: user._id,
            publicVendorId: randomUUID(),
            businessName,
            description: description || "",
            categoryIds,
            selectedCategories,
            eventTypeIds,
            contactPhone,
            ...(contactEmail ? { contactEmail } : {}),
            location,
            serviceAreas,
            ...(startingPrice !== undefined ? { startingPrice } : {}),
            approvalStatus: "pending",
            isActive: false,
          },
        ],
        { session },
      );

      registeredUser = user;
      registeredVendor = vendor;
    });

    // 11. Return the registration result.
    return res.status(201).json({
      success: true,
      message:
        "Vendor registration submitted successfully. Your account is pending approval.",
      data: {
        userId: registeredUser._id,
        vendorId: registeredVendor._id,
        publicVendorId: registeredVendor.publicVendorId,
        fullName: registeredUser.fullName,
        phoneNumber: registeredUser.phoneNumber,
        email: registeredUser.email,
        role: registeredUser.role,
        businessName: registeredVendor.businessName,
        approvalStatus: registeredVendor.approvalStatus,
        isActive: registeredVendor.isActive,
      },
    });
  } catch (error) {
    // 12. Handle duplicate records.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "An account or vendor profile with this identity already exists.",
      });
    }

    // 13. Forward unexpected errors to the central error handler.
    return next(error);
  } finally {
    // 14. Close the transaction session.
    if (session) {
      await session.endSession();
    }
  }
}

// GET: Retrieve the authenticated vendor's own profile.
async function getMyVendorProfile(req, res, next) {
  try {
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
      deletedAt: null,
    })
      .select(
        [
          "publicVendorId",
          "businessName",
          "description",
          "categoryIds",
          "selectedCategories",
          "eventTypeIds",
          "contactPhone",
          "contactEmail",
          "location",
          "serviceAreas",
          "images",
          "profilePhoto.secureUrl",
          "documents.pan.publicId",
          "documents.pan.originalName",
          "documents.pan.uploadedAt",
          "documents.gst.publicId",
          "documents.gst.originalName",
          "documents.gst.uploadedAt",
          "documents.businessLicense.publicId",
          "documents.businessLicense.originalName",
          "documents.businessLicense.uploadedAt",
          "startingPrice",
          "currency",
          "approvalStatus",
          "rejectionReason",
          "isActive",
          "createdAt",
          "updatedAt",
        ].join(" "),
      )
      .populate("categoryIds", "name slug")
      .populate("selectedCategories.categoryId", "name slug")
      .populate("selectedCategories.serviceIds", "name slug")
      .populate("eventTypeIds", "name slug")
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
<<<<<<< HEAD
=======

      if (vendor.approvalStatus === "approved" && vendor.isActive === true) {
        return res.status(403).json({
          success: false,
          message:
            "Approved vendors must submit profile changes for admin approval.",
        });
      }
>>>>>>> origin/deployment
    }

    const documentMetadata = (document) => ({
      isUploaded: Boolean(document?.publicId),
      originalName: document?.originalName || "",
      uploadedAt: document?.uploadedAt || null,
    });

    const safeVendor = {
      ...vendor,
      documents: {
        pan: documentMetadata(vendor.documents?.pan),
        gst: documentMetadata(vendor.documents?.gst),
        businessLicense: documentMetadata(vendor.documents?.businessLicense),
      },
    };

    return res.status(200).json({
      success: true,
      data: safeVendor,
    });
  } catch (error) {
    return next(error);
  }
}

// PUT: Update the authenticated vendor's existing profile.
async function updateMyVendorProfile(req, res, next) {
  try {
<<<<<<< HEAD
=======
    // Find the authenticated vendor.
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
      deletedAt: null,
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    // Approved vendors cannot use the onboarding profile update API.
    // Their restricted profile changes must go through admin approval.
    if (vendor.approvalStatus === "approved" || vendor.isActive === true) {
      return res.status(403).json({
        success: false,
        message:
          "Your profile is locked after approval. Submit a profile change request for restricted fields.",
      });
    }

>>>>>>> origin/deployment
    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    }).select("status");

    if (onboarding && !["draft", "rejected"].includes(onboarding.status)) {
      return res.status(409).json({
        success: false,
        message:
          "Your application is locked because it has already been submitted for review.",
      });
    }
    // 1. Validate the update request.
    const validation = vendorUpdateSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor profile update details.",
        errors: validation.error.issues,
      });
    }

    const updates = validation.data;

<<<<<<< HEAD
    // 2. Find the profile belonging to the authenticated vendor.
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
      deletedAt: null,
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

=======
>>>>>>> origin/deployment
    // 3. Build the final profile values.
    // Unchanged fields retain their existing values.
    const finalCategoryIds = (updates.categoryIds ?? vendor.categoryIds).map(
      (id) => id.toString(),
    );

    const finalEventTypeIds = (updates.eventTypeIds ?? vendor.eventTypeIds).map(
      (id) => id.toString(),
    );

    const finalSelectedCategories = (
      updates.selectedCategories ?? vendor.selectedCategories
    ).map((selection) => ({
      categoryId: selection.categoryId.toString(),
      serviceIds: selection.serviceIds.map((id) => id.toString()),
    }));

    const categorySelectionChanged =
      updates.categoryIds !== undefined ||
      updates.selectedCategories !== undefined;

    const serviceSelectionChanged = updates.selectedCategories !== undefined;

    const eventTypeSelectionChanged = updates.eventTypeIds !== undefined;

    // 4. Validate active main vendor categories only when
    // the vendor submits new or changed category selections.
    if (categorySelectionChanged) {
      const categories = await Category.find({
        _id: { $in: finalCategoryIds },
        parentId: null,
        isActive: true,
      }).select("_id");

      if (categories.length !== finalCategoryIds.length) {
        return res.status(400).json({
          success: false,
          message:
            "One or more selected vendor categories are invalid or inactive.",
        });
      }
    }

    // 5. Validate event types.
    // Existing inactive event types are preserved during unrelated updates.
    // Explicit event type changes require active event types.
    const eventTypeFilter = {
      _id: { $in: finalEventTypeIds },
      ...(eventTypeSelectionChanged ? { isActive: true } : {}),
    };

    const eventTypes = await EventType.find(eventTypeFilter).select(
      "_id vendorCategoryIds",
    );

    if (eventTypes.length !== finalEventTypeIds.length) {
      return res.status(400).json({
        success: false,
        message: eventTypeSelectionChanged
          ? "One or more selected event types are invalid or inactive."
          : "One or more selected event types no longer exist.",
      });
    }

    // 6. Check compatibility between categories and event types.
    const allowedCategoryIds = new Set(
      eventTypes.flatMap((eventType) =>
        eventType.vendorCategoryIds.map((id) => id.toString()),
      ),
    );

    const incompatibleCategoryIds = finalCategoryIds.filter(
      (id) => !allowedCategoryIds.has(id),
    );

    if (incompatibleCategoryIds.length > 0) {
      return res.status(400).json({
        success: false,
        message:
          "One or more selected vendor categories are not available for the selected event types.",
        incompatibleCategoryIds,
      });
    }

    // 7. Validate selected service/category relationships.
    const selectedCategoryIds = new Set();

    for (const selection of finalSelectedCategories) {
      if (!finalCategoryIds.includes(selection.categoryId)) {
        return res.status(400).json({
          success: false,
          message:
            "Each selected service category must also be included in categoryIds.",
        });
      }

      if (selectedCategoryIds.has(selection.categoryId)) {
        return res.status(400).json({
          success: false,
          message: "Duplicate selected service categories are not allowed.",
        });
      }

      selectedCategoryIds.add(selection.categoryId);
    }

    const serviceChecks = finalSelectedCategories.flatMap((selection) =>
      selection.serviceIds.map((serviceId) => ({
        serviceId,
        categoryId: selection.categoryId,
      })),
    );

    if (serviceChecks.length > 0 && serviceSelectionChanged) {
      const serviceIds = serviceChecks.map((service) => service.serviceId);

      const services = await Category.find({
        _id: { $in: serviceIds },
        isActive: true,
      }).select("_id parentId");

      const validServices = new Map(
        services.map((service) => [
          service._id.toString(),
          service.parentId?.toString(),
        ]),
      );

      const hasInvalidService = serviceChecks.some(
        ({ serviceId, categoryId }) =>
          validServices.get(serviceId) !== categoryId,
      );

      if (hasInvalidService) {
        return res.status(400).json({
          success: false,
          message:
            "One or more selected services are invalid, inactive, or do not belong to their selected category.",
        });
      }
    }

    // 8. Update only permitted business profile fields.
    const permittedFields = [
      "businessName",
      "description",
      "categoryIds",
      "selectedCategories",
      "eventTypeIds",
      "contactPhone",
      "contactEmail",
      "serviceAreas",
      "startingPrice",
    ];

    for (const field of permittedFields) {
      if (Object.prototype.hasOwnProperty.call(updates, field)) {
        vendor.set(field, updates[field]);
      }
    }

    // Merge partial location updates with the existing location.
    if (updates.location) {
      vendor.location = {
        ...vendor.location.toObject(),
        ...updates.location,
      };
    }

    // 9. Preserve the vendor's existing approval and active status.
    await vendor.save();

    // 10. Return the updated profile.
    await vendor.populate([
      { path: "categoryIds", select: "name slug" },
      { path: "selectedCategories.categoryId", select: "name slug" },
      { path: "selectedCategories.serviceIds", select: "name slug" },
      { path: "eventTypeIds", select: "name slug" },
    ]);

    return res.status(200).json({
      success: true,
      message: "Vendor profile updated successfully.",
      data: vendor,
    });
  } catch (error) {
    return next(error);
  }
}

<<<<<<< HEAD
=======
async function updateVendorPublicDetails(req, res, next) {
  try {
    const userId = req.user.userId;
    const body = req.body || {};

    const vendor = await Vendor.findOne({
      userId,
      deletedAt: null,
      approvalStatus: "approved",
      isActive: true,
    });

    if (!vendor) {
      return res.status(403).json({
        success: false,
        message: "Only active, approved vendors can update public details.",
      });
    }

    const allowedFields = ["description", "website", "instagram", "facebook"];

    const updates = {};

    for (const field of allowedFields) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) {
        continue;
      }

      if (typeof body[field] !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a string.`,
        });
      }

      updates[field] = body[field].trim();
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: "No public profile details provided.",
      });
    }

    for (const [field, value] of Object.entries(updates)) {
      vendor.set(field, value);
    }

    await vendor.save();

    return res.status(200).json({
      success: true,
      message: "Public vendor details updated successfully.",
      data: {
        description: vendor.description,
        website: vendor.website,
        instagram: vendor.instagram,
        facebook: vendor.facebook,
      },
    });
  } catch (error) {
    return next(error);
  }
}
// Update Typical Response Time directly without admin approval.
async function updateVendorResponseTime(req, res, next) {
  try {
    const { typicalResponseTime } = req.body;

    const allowedValues = [
      "Within 1 hour",
      "Within 3 hours",
      "Within 6 hours",
      "Within 12 hours",
      "Within 24 hours",
      "Within 48 hours",
    ];

    if (!allowedValues.includes(typicalResponseTime)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid response time.",
      });
    }

    const vendor = await Vendor.findOne({
      userId: req.user.userId,
      deletedAt: null,
      approvalStatus: "approved",
      isActive: true,
    });

    console.log("RESPONSE TIME UPDATE RECORD:", {
      userId: req.user.userId,
      vendorId: vendor?._id?.toString(),
      responseTimeBefore: vendor?.typicalResponseTime,
    });

    if (!vendor) {
      return res.status(403).json({
        success: false,
        message: "Only active approved vendors can update response time.",
      });
    }

    vendor.typicalResponseTime = typicalResponseTime;
    await vendor.save();
    const savedVendor = await Vendor.findById(vendor._id)
      .select("typicalResponseTime")
      .lean();

    console.log("RESPONSE TIME DATABASE VERIFICATION:", savedVendor);
    console.log("RESPONSE TIME SAVED:", {
      vendorId: vendor._id.toString(),
      responseTimeAfter: vendor.typicalResponseTime,
    });
    return res.status(200).json({
      success: true,
      message: "Typical Response Time updated successfully.",
      data: {
        typicalResponseTime: vendor.typicalResponseTime,
      },
    });
  } catch (error) {
    return next(error);
  }
}

>>>>>>> origin/deployment
module.exports = {
  registerVendor,
  getMyVendorProfile,
  updateMyVendorProfile,
<<<<<<< HEAD
=======
  updateVendorResponseTime,
  updateVendorPublicDetails,
>>>>>>> origin/deployment
};
