const mongoose = require("mongoose");
const VendorProfileChange = require("../models/VendorProfileChange");
const Vendor = require("../models/Vendor");
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

async function getProfileChangeRequests(req, res, next) {
  try {
    const { status = "pending" } = req.query;

    const filter = {};
    if (status !== "all") filter.status = status;

    const requests = await VendorProfileChange.find(filter)
      .sort({ createdAt: -1 })
      .populate("userId", "fullName vendorId email")
      .lean();

    const userIds = requests.map((item) => item.userId?._id).filter(Boolean);

    const vendors = await Vendor.find({
      userId: { $in: userIds },
    })
      .select(
        "userId publicVendorId businessName ownerName startingPrice experienceYears location district pincode serviceAreas whatsapp brochures portfolioMedia profilePhoto",
      )
      .lean();

    const vendorMap = new Map(
      vendors.map((vendor) => [String(vendor.userId), vendor]),
    );

    return res.status(200).json({
      success: true,
      data: requests.map((request) => {
        const user = request.userId || {};
        const vendor = vendorMap.get(String(user._id)) || {};

        return {
          id: String(request._id),
          vendorId: user.vendorId || vendor.publicVendorId || "",
          userId: String(user._id || ""),
          businessName:
            vendor.businessName ||
            request.changes?.businessName ||
            "Unnamed business",
          currentBrochures: vendor.brochures || [],
          currentPortfolioMedia: vendor.portfolioMedia || [],
          currentProfilePhoto: vendor.profilePhoto || null,
          owner: vendor.ownerName || user.fullName || "—",
          currentBusinessName: vendor.businessName || "",
          currentOwnerName: vendor.ownerName || user.fullName || "",
          currentStartingPrice: vendor.startingPrice ?? null,
          currentExperienceYears:
            vendor.experienceYears != null
              ? String(vendor.experienceYears).trim()
              : "",
          currentAddressLine: vendor.location?.address || "",
          currentAddressCity: vendor.location?.city || "",
          currentDistrict: vendor.district || "",
          currentState: vendor.location?.state || "",
          currentPincode: vendor.pincode || "",
          currentWhatsapp: vendor.whatsapp || "",
          currentCities: vendor.serviceAreas || [],
          status: request.status,
          changes: request.changes || {},
          submittedAt: request.createdAt,
          updatedAt: request.updatedAt,
          reviewedAt: request.reviewedAt,
          rejectionReason: request.rejectionReason || "",
          reviewNote: request.reviewNote || "",
        };
      }),
    });
  } catch (error) {
    return next(error);
  }
}

async function reviewProfileChange(req, res, next) {
  try {
    const { id, action } = req.params;
    const { reason = "", requestedFields = [] } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile change request ID.",
      });
    }

    if (!["approve", "reject", "request-changes"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review action.",
      });
    }

    if (action !== "approve" && !String(reason).trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a review reason.",
      });
    }

    if (
      action === "request-changes" &&
      (!Array.isArray(requestedFields) || !requestedFields.length)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please specify the fields that need changes.",
      });
    }

    const request = await VendorProfileChange.findOne({
      _id: id,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending profile change request not found.",
      });
    }

    if (action === "approve") {
      const vendor = await Vendor.findOne({
        userId: request.userId,
        deletedAt: null,
      });

      if (
        !vendor ||
        vendor.approvalStatus !== "approved" ||
        vendor.isActive !== true
      ) {
        return res.status(404).json({
          success: false,
          message: "Active approved vendor profile not found.",
        });
      }

      const changes = request.changes?.toObject
        ? request.changes.toObject()
        : request.changes || {};

      if (changes.businessName !== undefined)
        vendor.businessName = changes.businessName;

      if (changes.description !== undefined)
        vendor.description = changes.description;

      const oldProfilePhotoPublicId = vendor.profilePhoto?.publicId;
      // Keep existing media IDs for Cloudinary cleanup after approval.
      const oldPortfolioMedia = (vendor.portfolioMedia || []).map((media) => ({
        publicId: media.publicId,
        resourceType: media.resourceType,
      }));

      const oldBrochures = (vendor.brochures || []).map((brochure) => ({
        publicId: brochure.publicId,
      }));
      if (changes.profilePhoto !== undefined) {
        const proposedPhoto = changes.profilePhoto;

        // Empty values mean the vendor requested photo removal.
        if (!proposedPhoto?.publicId && !proposedPhoto?.secureUrl) {
          vendor.profilePhoto = {
            publicId: "",
            secureUrl: "",
          };
        } else {
          vendor.profilePhoto = {
            publicId: proposedPhoto.publicId,
            secureUrl: proposedPhoto.secureUrl,
          };
        }
      }
      // Apply portfolio media only after admin approval.
      if (changes.portfolioMedia !== undefined) {
        vendor.portfolioMedia = changes.portfolioMedia;
      }
      // Apply brochures only after admin approval.
      if (changes.brochures !== undefined) {
        vendor.brochures = changes.brochures;
      }

      if (changes.mobile !== undefined) vendor.contactPhone = changes.mobile;

      if (changes.email !== undefined) vendor.contactEmail = changes.email;

      if (changes.whatsapp !== undefined) vendor.whatsapp = changes.whatsapp;

      if (changes.website !== undefined) vendor.website = changes.website;

      if (changes.instagram !== undefined) vendor.instagram = changes.instagram;

      if (changes.facebook !== undefined) vendor.facebook = changes.facebook;

      if (changes.startingPrice !== undefined)
        vendor.startingPrice = changes.startingPrice;

      if (changes.experienceYears !== undefined)
        vendor.experienceYears = changes.experienceYears;

      if (changes.typicalResponseTime !== undefined)
        vendor.typicalResponseTime = changes.typicalResponseTime;

      if (changes.addressLine !== undefined) {
        vendor.location = vendor.location || {};
        vendor.location.address = changes.addressLine;
      }

      if (changes.addressCity !== undefined) {
        vendor.location = vendor.location || {};
        vendor.location.city = changes.addressCity;
      }
      if (changes.cityCode !== undefined) {
        vendor.location = vendor.location || {};
        vendor.location.cityCode = changes.cityCode;
      }

      if (changes.districtCode !== undefined) {
        vendor.districtCode = changes.districtCode;
      }

      if (changes.state !== undefined) {
        vendor.location = vendor.location || {};
        vendor.location.state = changes.state;
      }

      if (changes.district !== undefined) vendor.district = changes.district;

      if (changes.pincode !== undefined) vendor.pincode = changes.pincode;

      if (changes.cities !== undefined) vendor.serviceAreas = changes.cities;

      await vendor.save();

      // Clean up portfolio files removed or replaced after admin approval.
      if (changes.portfolioMedia !== undefined) {
        const newPortfolioPublicIds = new Set(
          (vendor.portfolioMedia || []).map((media) => media.publicId),
        );

        for (const oldMedia of oldPortfolioMedia) {
          if (
            oldMedia.publicId &&
            !newPortfolioPublicIds.has(oldMedia.publicId)
          ) {
            await cloudinary.uploader
              .destroy(oldMedia.publicId, {
                resource_type: oldMedia.resourceType || "image",
              })
              .catch((error) => {
                console.error(
                  "Old portfolio media cleanup failed:",
                  error.message,
                );
              });
          }
        }
      }

      // Clean up brochure PDFs removed after admin approval.
      if (changes.brochures !== undefined) {
        const newBrochurePublicIds = new Set(
          (vendor.brochures || []).map((brochure) => brochure.publicId),
        );

        for (const oldBrochure of oldBrochures) {
          if (
            oldBrochure.publicId &&
            !newBrochurePublicIds.has(oldBrochure.publicId)
          ) {
            await cloudinary.uploader
              .destroy(oldBrochure.publicId, {
                resource_type: "raw",
              })
              .catch((error) => {
                console.error("Old brochure cleanup failed:", error.message);
              });
          }
        }
      }

      if (changes.ownerName !== undefined) {
        await User.updateOne(
          { _id: request.userId },
          { $set: { fullName: changes.ownerName } },
        );
      }
      if (
        oldProfilePhotoPublicId &&
        changes.profilePhoto !== undefined &&
        oldProfilePhotoPublicId !== changes.profilePhoto?.publicId
      ) {
        await cloudinary.uploader
          .destroy(oldProfilePhotoPublicId, { resource_type: "image" })
          .catch((error) => {
            console.error("Old profile photo cleanup failed:", error.message);
          });
      }

      request.status = "approved";
      request.reviewNote = "Approved by admin.";
    } else if (action === "reject") {
      // Clean up newly uploaded files that are rejected.
      const vendor = await Vendor.findOne({
        userId: request.userId,
        deletedAt: null,
      });

      const changes = request.changes?.toObject
        ? request.changes.toObject()
        : request.changes || {};

      if (vendor) {
        const livePortfolioIds = new Set(
          (vendor.portfolioMedia || []).map((media) => media.publicId),
        );

        const liveBrochureIds = new Set(
          (vendor.brochures || []).map((brochure) => brochure.publicId),
        );

        for (const media of changes.portfolioMedia || []) {
          if (media.publicId && !livePortfolioIds.has(media.publicId)) {
            await cloudinary.uploader
              .destroy(media.publicId, {
                resource_type: media.resourceType || "image",
              })
              .catch((error) => {
                console.error(
                  "Rejected portfolio cleanup failed:",
                  error.message,
                );
              });
          }
        }

        for (const brochure of changes.brochures || []) {
          if (brochure.publicId && !liveBrochureIds.has(brochure.publicId)) {
            await cloudinary.uploader
              .destroy(brochure.publicId, {
                resource_type: "raw",
              })
              .catch((error) => {
                console.error(
                  "Rejected brochure cleanup failed:",
                  error.message,
                );
              });
          }
        }
      }

      request.status = "rejected";
      request.rejectionReason = String(reason).trim();
    } else {
      request.status = "request_changes";
      request.reviewNote = String(reason).trim();
      request.requestedFields = requestedFields;
    }

    request.reviewedBy = req.user.userId;
    request.reviewedAt = new Date();

    await request.save();

    return res.status(200).json({
      success: true,
      message: "Profile change request reviewed successfully.",
      data: {
        requestId: request._id,
        status: request.status,
        reviewedAt: request.reviewedAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProfileChangeRequests,
  reviewProfileChange,
};
