const mongoose = require("mongoose");
const Vendor = require("../models/Vendor");
const VendorProfileChange = require("../models/VendorProfileChange");
const cloudinary = require("../config/cloudinary");
const User = require("../models/User");
const VendorOnboarding = require("../models/VendorOnboarding");
// GET: List pending vendor profile-change requests.
async function getPendingVendorProfileChanges(req, res, next) {
  try {
    const { page = 1, limit = 10 } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters.",
      });
    }

    const filter = { status: "pending" };
    const skip = (pageNumber - 1) * limitNumber;

    const [requests, total] = await Promise.all([
      VendorProfileChange.find(filter)
        .select("-__v")
        .populate("userId", "fullName phoneNumber email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      VendorProfileChange.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: requests.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: requests,
    });
  } catch (error) {
    return next(error);
  }
}

// GET: List vendor applications.

async function getVendorApplications(req, res, next) {
  try {
    const { status = "pending", page = 1, limit = 10 } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !["pending", "approved", "rejected"].includes(status) ||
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

    const filter = {
      approvalStatus: status,
      deletedAt: null,
    };

    const skip = (pageNumber - 1) * limitNumber;

    const [vendors, total] = await Promise.all([
      Vendor.find(filter)
        .select("-__v")
        .populate("userId", "fullName phoneNumber email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      Vendor.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: vendors.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: vendors,
    });
  } catch (error) {
    return next(error);
  }
}

// GET: View one vendor application.
async function getVendorApplicationById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    const vendor = await Vendor.findOne({
      _id: id,
      deletedAt: null,
    })
      .select("-__v")
      .populate("userId", "fullName phoneNumber email")
      .populate("categoryIds", "name slug")
      .populate("eventTypeIds", "name slug")
      .populate("reviewedBy", "fullName")
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: vendor,
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH: Approve a pending vendor application.
async function approveVendor(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    const vendor = await Vendor.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "pending",
        deletedAt: null,
      },
      {
        $set: {
          approvalStatus: "approved",
          isActive: true,
          rejectionReason: null,
          reviewedBy: req.user.userId,
          reviewedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!vendor) {
      const exists = await Vendor.exists({
        _id: id,
        deletedAt: null,
      });

      return res.status(exists ? 409 : 404).json({
        success: false,
        message: exists
          ? "Vendor application has already been reviewed."
          : "Vendor application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor approved successfully.",
      data: vendor,
    });
  } catch (error) {
    return next(error);
  }
}

// ADMIN: Approve a vendor's pending profile changes.
async function approveVendorProfileChange(req, res, next) {
  let oldProfilePhotoId = null;

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile-change request ID.",
      });
    }

    const profileChange = await VendorProfileChange.findOne({
      _id: id,
      status: "pending",
    });

    if (!profileChange) {
      return res.status(404).json({
        success: false,
        message: "Pending profile-change request not found.",
      });
    }

    const vendor = await Vendor.findOne({
      userId: profileChange.userId,
      deletedAt: null,
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const changes = profileChange.changes.toObject
      ? profileChange.changes.toObject()
      : profileChange.changes;

    const user = await User.findById(profileChange.userId);
    const onboarding = await VendorOnboarding.findOne({
      userId: profileChange.userId,
    });

    if (changes.businessName !== undefined) {
      vendor.businessName = changes.businessName;
      if (onboarding) onboarding.businessName = changes.businessName;
    }

    if (changes.description !== undefined) {
      vendor.description = changes.description;
    }

    if (changes.mobile !== undefined) {
      vendor.contactPhone = changes.mobile;
    }

    if (changes.whatsapp !== undefined) {
      vendor.whatsapp = changes.whatsapp;
    }

    if (changes.email !== undefined) {
      vendor.contactEmail = changes.email;
    }

    if (changes.addressLine !== undefined) {
      vendor.location.address = changes.addressLine;
    }

    if (changes.addressCity !== undefined) {
      vendor.location.city = changes.addressCity;
    }

    if (changes.state !== undefined) {
      vendor.location.state = changes.state;
    }

    if (changes.district !== undefined) {
      vendor.district = changes.district;
    }

    if (changes.pincode !== undefined) {
      vendor.pincode = changes.pincode;
    }

    if (changes.cities !== undefined) {
      vendor.serviceAreas = changes.cities;
      if (onboarding) onboarding.serviceCities = changes.cities;
    }

    if (changes.startingPrice !== undefined) {
      vendor.startingPrice = changes.startingPrice;
    }

    if (changes.experienceYears !== undefined) {
      vendor.experienceYears = changes.experienceYears;
    }

    if (changes.website !== undefined) {
      vendor.website = changes.website;
    }

    if (changes.instagram !== undefined) {
      vendor.instagram = changes.instagram;
    }

    if (changes.facebook !== undefined) {
      vendor.facebook = changes.facebook;
    }

    if (changes.category !== undefined && onboarding) {
      onboarding.serviceCategory = changes.category;
    }

    if (changes.typicalResponseTime !== undefined && onboarding) {
      onboarding.typicalResponseTime = changes.typicalResponseTime;
    }

    if (changes.ownerName !== undefined && user) {
      user.fullName = changes.ownerName;
    }

    if (changes.profilePhoto?.publicId) {
      oldProfilePhotoId = vendor.profilePhoto?.publicId || null;

      vendor.profilePhoto = {
        publicId: changes.profilePhoto.publicId,
        secureUrl: changes.profilePhoto.secureUrl,
      };
    }

    profileChange.status = "approved";
    profileChange.reviewedBy = req.user.userId;
    profileChange.reviewedAt = new Date();
    profileChange.rejectionReason = "";

    // Save all affected records.
    await Promise.all([
      vendor.save(),
      profileChange.save(),
      ...(user ? [user.save()] : []),
      ...(onboarding ? [onboarding.save()] : []),
    ]);

    // Delete the previous approved photo only after database saves succeed.
    if (
      oldProfilePhotoId &&
      oldProfilePhotoId !== vendor.profilePhoto?.publicId
    ) {
      await cloudinary.uploader.destroy(oldProfilePhotoId, {
        resource_type: "image",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor profile changes approved successfully.",
      data: {
        requestId: profileChange._id,
        status: profileChange.status,
        vendorId: vendor._id,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH: Reject a pending vendor application.
async function rejectVendor(req, res, next) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vendor ID.",
      });
    }

    if (typeof rejectionReason !== "string" || !rejectionReason.trim()) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required.",
      });
    }

    const vendor = await Vendor.findOneAndUpdate(
      {
        _id: id,
        approvalStatus: "pending",
        deletedAt: null,
      },
      {
        $set: {
          approvalStatus: "rejected",
          isActive: false,
          rejectionReason: rejectionReason.trim(),
          reviewedBy: req.user.userId,
          reviewedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!vendor) {
      const exists = await Vendor.exists({
        _id: id,
        deletedAt: null,
      });

      return res.status(exists ? 409 : 404).json({
        success: false,
        message: exists
          ? "Vendor application has already been reviewed."
          : "Vendor application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor rejected successfully.",
      data: vendor,
    });
  } catch (error) {
    return next(error);
  }
}
// ADMIN: Reject a vendor's pending profile changes.
async function rejectVendorProfileChange(req, res, next) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile-change request ID.",
      });
    }

    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason.",
      });
    }

    const profileChange = await VendorProfileChange.findOne({
      _id: id,
      status: "pending",
    });

    if (!profileChange) {
      return res.status(404).json({
        success: false,
        message: "Pending profile-change request not found.",
      });
    }

    const pendingPhotoId = profileChange.changes?.profilePhoto?.publicId;

    profileChange.status = "rejected";
    profileChange.reviewedBy = req.user.userId;
    profileChange.reviewedAt = new Date();
    profileChange.rejectionReason = rejectionReason.trim();

    await profileChange.save();

    // Remove the unapproved replacement photo, if one was submitted.
    if (pendingPhotoId) {
      await cloudinary.uploader.destroy(pendingPhotoId, {
        resource_type: "image",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vendor profile changes rejected.",
      data: {
        requestId: profileChange._id,
        status: profileChange.status,
        rejectionReason: profileChange.rejectionReason,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getVendorApplications,
  getVendorApplicationById,
  approveVendor,
  rejectVendor,
  getPendingVendorProfileChanges,
  approveVendorProfileChange,
  rejectVendorProfileChange,
};
