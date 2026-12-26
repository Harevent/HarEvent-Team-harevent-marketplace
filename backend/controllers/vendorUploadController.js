const mongoose = require("mongoose");
const { Readable } = require("stream");
const Vendor = require("../models/Vendor");
const cloudinary = require("../config/cloudinary");
const uploadBuffer = require("../utils/cloudinaryUpload");
const VendorOnboarding = require("../models/VendorOnboarding");
<<<<<<< HEAD
=======
const VendorProfileChange = require("../models/VendorProfileChange");
>>>>>>> origin/deployment
// Upload a new profile photo for admin approval.

async function uploadVendorProfilePhoto(req, res, next) {
  let uploadedPublicId;
  let savedToDatabase = false;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile photo.",
      });
    }

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(req.file.mimetype)
    ) {
      return res.status(400).json({
        success: false,
        message: "Only JPG, PNG, and WEBP profile photos are allowed.",
      });
    }
    if (req.file.size > 5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: "Profile photo must be smaller than 5 MB.",
      });
    }

<<<<<<< HEAD
    // Continue with onboarding lookup...

=======
    // Check whether this account already has an approved Vendor profile.
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
    });

    if (vendor) {
      if (vendor.approvalStatus !== "approved" || vendor.isActive !== true) {
        return res.status(403).json({
          success: false,
          message: "Your vendor account is not currently active.",
        });
      }

      const result = await uploadBuffer(req.file.buffer, {
        folder: "harevent/vendors/profiles",
        resource_type: "image",
        transformation: [
          { width: 1200, height: 800, crop: "limit" },
          { quality: "auto" },
          { fetch_format: "auto" },
        ],
      });

      uploadedPublicId = result.public_id;

      const proposedPhoto = {
        publicId: result.public_id,
        secureUrl: result.secure_url,
      };

      // Reuse an existing pending profile-change request if present.
      let request = await VendorProfileChange.findOne({
        userId: req.user.userId,
        status: { $in: ["pending", "request_changes"] },
      });

      if (request) {
        const existingChanges = request.changes?.toObject
          ? request.changes.toObject()
          : request.changes || {};

        request.changes = {
          ...existingChanges,
          profilePhoto: proposedPhoto,
        };

        request.status = "pending";
        request.reviewNote = "";
        request.rejectionReason = "";
        request.requestedFields = [];

        await request.save();
      } else {
        request = await VendorProfileChange.create({
          userId: req.user.userId,
          changes: {
            profilePhoto: proposedPhoto,
          },
        });
      }

      savedToDatabase = true;

      return res.status(200).json({
        success: true,
        message: "Profile photo submitted for admin approval.",
        data: {
          profilePhoto: proposedPhoto,
          requestId: request._id,
          status: request.status,
        },
      });
    }

    // No approved Vendor profile: continue with onboarding flow.
>>>>>>> origin/deployment
    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    });

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding application not found.",
      });
    }
<<<<<<< HEAD
=======

>>>>>>> origin/deployment
    if (!["draft", "rejected"].includes(onboarding.status)) {
      return res.status(409).json({
        success: false,
        message:
          "Your application is locked because it has already been submitted for review.",
      });
    }

    const result = await uploadBuffer(req.file.buffer, {
      folder: "harevent/vendors/profiles",
      resource_type: "image",
      transformation: [
        { width: 1200, height: 800, crop: "limit" },
        { quality: "auto" },
        { fetch_format: "auto" },
      ],
    });
    console.log("CLOUDINARY BROCHURE UPLOAD:", {
      public_id: result.public_id,
      resource_type: result.resource_type,
      type: result.type,
      access_mode: result.access_mode,
      secure_url: result.secure_url,
    });

    uploadedPublicId = result.public_id;

    const oldPublicId = onboarding.profilePhoto?.publicId;

    onboarding.profilePhoto = {
      publicId: result.public_id,
      secureUrl: result.secure_url,
      uploadedAt: new Date(),
    };

    await onboarding.save();
    savedToDatabase = true;

    if (oldPublicId && oldPublicId !== result.public_id) {
      await cloudinary.uploader
        .destroy(oldPublicId, { resource_type: "image" })
        .catch((error) => {
          console.error("Old profile photo cleanup failed:", error.message);
        });
    }

    return res.status(200).json({
      success: true,
      message: "Onboarding profile photo uploaded successfully.",
      data: {
        profilePhoto: {
          secureUrl: onboarding.profilePhoto.secureUrl,
          uploadedAt: onboarding.profilePhoto.uploadedAt,
        },
      },
    });
  } catch (error) {
    if (uploadedPublicId && !savedToDatabase) {
      await cloudinary.uploader
        .destroy(uploadedPublicId, { resource_type: "image" })
        .catch(() => {});
    }

    return next(error);
  }
}

// Delete the onboarding business profile photo.
<<<<<<< HEAD
async function deleteVendorProfilePhoto(req, res, next) {
  try {
=======

async function deleteVendorProfilePhoto(req, res, next) {
  try {
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
    });

    if (vendor) {
      if (vendor.approvalStatus !== "approved" || vendor.isActive !== true) {
        return res.status(403).json({
          success: false,
          message: "Your vendor account is not currently active.",
        });
      }

      if (!vendor.profilePhoto?.publicId) {
        return res.status(404).json({
          success: false,
          message: "No business profile photo found.",
        });
      }

      // An empty photo object represents a requested photo removal.
      const removalRequest = {
        publicId: "",
        secureUrl: "",
      };

      let request = await VendorProfileChange.findOne({
        userId: req.user.userId,
        status: { $in: ["pending", "request_changes"] },
      });

      if (request) {
        const existingChanges = request.changes?.toObject
          ? request.changes.toObject()
          : request.changes || {};

        request.changes = {
          ...existingChanges,
          profilePhoto: removalRequest,
        };

        request.status = "pending";
        request.reviewNote = "";
        request.rejectionReason = "";
        request.requestedFields = [];

        await request.save();
      } else {
        request = await VendorProfileChange.create({
          userId: req.user.userId,
          changes: {
            profilePhoto: removalRequest,
          },
        });
      }

      return res.status(200).json({
        success: true,
        message: "Profile photo removal submitted for admin approval.",
        data: {
          requestId: request._id,
          status: request.status,
        },
      });
    }

    // Keep onboarding photo deletion immediate.
>>>>>>> origin/deployment
    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    });

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding application not found.",
      });
    }

    if (!["draft", "rejected"].includes(onboarding.status)) {
      return res.status(409).json({
        success: false,
        message:
          "Your application is locked because it has already been submitted for review.",
      });
    }

    const oldPublicId = onboarding.profilePhoto?.publicId;

    if (!oldPublicId) {
      return res.status(404).json({
        success: false,
        message: "No business profile photo found.",
      });
    }

<<<<<<< HEAD
    // Remove the photo reference from MongoDB first.
    onboarding.profilePhoto = undefined;
    await onboarding.save();

    // Remove the old photo from Cloudinary.
=======
    onboarding.profilePhoto = undefined;
    await onboarding.save();

>>>>>>> origin/deployment
    await cloudinary.uploader
      .destroy(oldPublicId, { resource_type: "image" })
      .catch((error) => {
        console.error("Profile photo cleanup failed:", error.message);
      });

    return res.status(200).json({
      success: true,
      message: "Business profile photo removed successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

// Upload or replace a vendor business document.

async function uploadVendorDocument(req, res, next) {
  let uploadedPublicId;
  let savedToDatabase = false;

  try {
    const { documentType } = req.params;
    const allowedDocuments = ["pan", "gst", "businessLicense"];

    if (!allowedDocuments.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document type.",
      });
    }
<<<<<<< HEAD
=======
    // PAN / Identity Proof cannot be changed after vendor approval.
    if (documentType === "pan") {
      const approvedVendor = await Vendor.findOne({
        userId: req.user.userId,
        approvalStatus: "approved",
        isActive: true,
        deletedAt: null,
      });

      if (approvedVendor) {
        return res.status(403).json({
          success: false,
          message:
            "PAN / Identity Proof cannot be changed after vendor approval.",
        });
      }
    }
>>>>>>> origin/deployment

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a document.",
      });
    }

    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    });

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding application not found.",
      });
    }
    if (!["draft", "rejected"].includes(onboarding.status)) {
      return res.status(409).json({
        success: false,
        message:
          "Your application is locked because it has already been submitted for review.",
      });
    }

    const result = await uploadBuffer(req.file.buffer, {
      folder: `harevent/vendors/documents/${documentType}`,
      resource_type: "raw",
      type: "authenticated",
      use_filename: true,
      unique_filename: true,
    });

    uploadedPublicId = result.public_id;

    const oldPublicId = onboarding.documents?.[documentType]?.publicId;

    onboarding.documents[documentType] = {
      publicId: result.public_id,
      secureUrl: "",
      originalName: req.file.originalname,
      uploadedAt: new Date(),
    };

    await onboarding.save();
    savedToDatabase = true;

    // Delete the replaced document after the new reference is saved.
    if (oldPublicId && oldPublicId !== result.public_id) {
      await cloudinary.uploader
        .destroy(oldPublicId, {
          resource_type: "raw",
          type: "authenticated",
        })
        .catch((error) => {
          console.error("Old document cleanup failed:", error.message);
        });
    }

    return res.status(200).json({
      success: true,
      message: "Onboarding document uploaded successfully.",
      data: {
        documentType,
        originalName: req.file.originalname,
        uploadedAt: onboarding.documents[documentType].uploadedAt,
      },
    });
  } catch (error) {
    // Only delete the new asset if the database did not save its reference.
    if (uploadedPublicId && !savedToDatabase) {
      await cloudinary.uploader
        .destroy(uploadedPublicId, {
          resource_type: "raw",
          type: "authenticated",
        })
        .catch(() => {});
    }

    return next(error);
  }
}
// View an uploaded vendor business document securely.
async function viewVendorDocument(req, res, next) {
  try {
    const { documentType } = req.params;
    const allowedDocuments = ["pan", "gst", "businessLicense"];

    if (!allowedDocuments.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document type.",
      });
    }

    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    });

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding application not found.",
      });
    }

    const document = onboarding.documents?.[documentType];

    if (!document?.publicId) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const fileUrl = cloudinary.utils.private_download_url(
      document.publicId,
      "pdf",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 300,
      },
    );

    const response = await fetch(fileUrl);

    if (!response.ok || !response.body) {
      return res.status(502).json({
        success: false,
        message: "Unable to retrieve document.",
      });
    }

    res.status(200);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(document.originalName || "document.pdf")}"`,
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");

    Readable.fromWeb(response.body).pipe(res);
  } catch (error) {
    return next(error);
  }
}

// Delete an uploaded vendor business document.
async function deleteVendorDocument(req, res, next) {
  try {
    const { documentType } = req.params;
    const allowedDocuments = ["pan", "gst", "businessLicense"];

    if (!allowedDocuments.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document type.",
      });
    }
<<<<<<< HEAD
=======
    // PAN / Identity Proof cannot be deleted after vendor approval.
    if (documentType === "pan") {
      const approvedVendor = await Vendor.findOne({
        userId: req.user.userId,
        approvalStatus: "approved",
        isActive: true,
        deletedAt: null,
      });

      if (approvedVendor) {
        return res.status(403).json({
          success: false,
          message:
            "PAN / Identity Proof cannot be deleted after vendor approval.",
        });
      }
    }
>>>>>>> origin/deployment

    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    });

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor onboarding application not found.",
      });
    }

    if (!["draft", "rejected"].includes(onboarding.status)) {
      return res.status(409).json({
        success: false,
        message:
          "Your application is locked because it has already been submitted for review.",
      });
    }

    const document = onboarding.documents?.[documentType];

    if (!document?.publicId) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const publicId = document.publicId;

    // Remove the document reference from MongoDB.
    onboarding.documents[documentType] = undefined;
    onboarding.markModified("documents");

    await onboarding.save();

    // Remove the actual PDF from Cloudinary.
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "raw",
      type: "authenticated",
    });
    return res.status(200).json({
      success: true,
      message: "Business document deleted successfully.",
      data: { documentType },
    });
  } catch (error) {
    return next(error);
  }
}

async function uploadVendorPortfolioMedia(req, res, next) {
  let uploadedPublicId;
  let uploadedResourceType;
  let savedToDatabase = false;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a photo or video.",
      });
    }

    const resourceType = req.file.mimetype.startsWith("video/")
      ? "video"
      : "image";

    if (
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
        "video/mp4",
        "video/quicktime",
        "video/webm",
      ].includes(req.file.mimetype)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Only JPG, PNG, WEBP images and MP4, WEBM, MOV videos are allowed.",
      });
    }

    const replaceMediaId = req.body.replaceMediaId || null;

    if (replaceMediaId && !mongoose.isValidObjectId(replaceMediaId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid media replacement ID.",
      });
    }

    if (replaceMediaId && resourceType !== "video") {
      return res.status(400).json({
        success: false,
        message: "Only an existing video can be replaced.",
      });
    }

    const vendor = await Vendor.findOne({
      userId: req.user.userId,
<<<<<<< HEAD
    });

=======
      deletedAt: null,
    });

    if (
      vendor &&
      (vendor.approvalStatus !== "approved" || vendor.isActive !== true)
    ) {
      return res.status(403).json({
        success: false,
        message: "Your vendor account is not currently active.",
      });
    }

>>>>>>> origin/deployment
    const onboarding = vendor
      ? null
      : await VendorOnboarding.findOne({
          userId: req.user.userId,
        });

    if (!vendor && !onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile or onboarding application not found.",
      });
    }
<<<<<<< HEAD
=======

>>>>>>> origin/deployment
    if (!vendor && !["draft", "rejected"].includes(onboarding.status)) {
      return res.status(409).json({
        success: false,
        message:
          "Your application is locked because it has already been submitted for review.",
      });
    }

    const currentMedia = vendor
      ? vendor.portfolioMedia || []
      : onboarding.portfolioMedia || [];

    let existingMedia = null;

    if (replaceMediaId) {
      existingMedia = currentMedia.find(
        (media) => media._id.toString() === replaceMediaId,
      );

      if (!existingMedia) {
        return res.status(404).json({
          success: false,
          message: "The video to replace was not found.",
        });
      }

      if (existingMedia.resourceType !== "video") {
        return res.status(400).json({
          success: false,
          message: "The selected media is not a video.",
        });
      }
    }

    if (!vendor) {
<<<<<<< HEAD
      // Replacing an existing video does not increase the file count.
=======
>>>>>>> origin/deployment
      if (!replaceMediaId && currentMedia.length >= 4) {
        return res.status(400).json({
          success: false,
          message: "You can upload a maximum of 4 portfolio files.",
        });
      }

      const existingVideoCount = currentMedia.filter(
        (media) =>
          media.resourceType === "video" &&
          media._id.toString() !== replaceMediaId,
      ).length;

      if (resourceType === "video" && existingVideoCount >= 1) {
        return res.status(400).json({
          success: false,
          message: "You can upload a maximum of 1 portfolio video.",
        });
      }
    }

<<<<<<< HEAD
    // Upload the new asset before touching the existing video.
=======
>>>>>>> origin/deployment
    const result = await uploadBuffer(req.file.buffer, {
      folder: "harevent/vendors/portfolio",
      resource_type: resourceType,
    });

    uploadedPublicId = result.public_id;
    uploadedResourceType = resourceType;

    const mediaItem = {
      publicId: result.public_id,
      secureUrl: result.secure_url,
      resourceType,
      originalName: req.file.originalname,
      uploadedAt: new Date(),
    };

<<<<<<< HEAD
    let oldPublicId = null;
    let oldResourceType = null;

    if (existingMedia) {
      oldPublicId = existingMedia.publicId;
      oldResourceType = existingMedia.resourceType;

=======
    if (vendor) {
      // Store approved-vendor portfolio changes for admin approval.
      let request = await VendorProfileChange.findOne({
        userId: req.user.userId,
        status: { $in: ["pending", "request_changes"] },
      });

      const existingChanges = request
        ? request.changes?.toObject
          ? request.changes.toObject()
          : request.changes || {}
        : {};

      const proposedMedia = Array.isArray(existingChanges.portfolioMedia)
        ? [...existingChanges.portfolioMedia]
        : (vendor.portfolioMedia || []).map((media) => media.toObject());

      if (replaceMediaId) {
        const index = proposedMedia.findIndex(
          (media) => String(media._id) === String(replaceMediaId),
        );

        if (index === -1) {
          return res.status(404).json({
            success: false,
            message: "The proposed video replacement was not found.",
          });
        }

        proposedMedia[index] = {
          ...proposedMedia[index],
          ...mediaItem,
        };
      } else {
        proposedMedia.push(mediaItem);
      }

      if (proposedMedia.length > 4) {
        return res.status(400).json({
          success: false,
          message: "You can upload a maximum of 4 portfolio files.",
        });
      }

      const videoCount = proposedMedia.filter(
        (media) => media.resourceType === "video",
      ).length;

      if (videoCount > 1) {
        return res.status(400).json({
          success: false,
          message: "You can upload a maximum of 1 portfolio video.",
        });
      }

      if (request) {
        request.changes = {
          ...existingChanges,
          portfolioMedia: proposedMedia,
        };

        request.status = "pending";
        request.reviewNote = "";
        request.rejectionReason = "";
        request.requestedFields = [];

        await request.save();
      } else {
        request = await VendorProfileChange.create({
          userId: req.user.userId,
          changes: {
            portfolioMedia: proposedMedia,
          },
        });
      }

      savedToDatabase = true;

      return res.status(201).json({
        success: true,
        message: "Portfolio change submitted for admin approval.",
        data: {
          portfolioMedia: proposedMedia,
          requestId: request._id,
          status: request.status,
        },
      });
    }

    // Keep onboarding uploads immediate.
    if (existingMedia) {
>>>>>>> origin/deployment
      existingMedia.publicId = mediaItem.publicId;
      existingMedia.secureUrl = mediaItem.secureUrl;
      existingMedia.resourceType = mediaItem.resourceType;
      existingMedia.originalName = mediaItem.originalName;
      existingMedia.uploadedAt = mediaItem.uploadedAt;
<<<<<<< HEAD
    } else if (vendor) {
      vendor.portfolioMedia.push(mediaItem);
=======
>>>>>>> origin/deployment
    } else {
      onboarding.portfolioMedia.push(mediaItem);
    }

<<<<<<< HEAD
    if (vendor) {
      await vendor.save();
    } else {
      await onboarding.save();
    }

    savedToDatabase = true;

    // Delete the previous Cloudinary video only after the new one is saved.
    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId, {
          resource_type: oldResourceType,
        });
      } catch (cleanupError) {
        console.error("Old portfolio video cleanup failed:", cleanupError);
      }
    }

=======
    await onboarding.save();
    savedToDatabase = true;

>>>>>>> origin/deployment
    return res.status(201).json({
      success: true,
      message: replaceMediaId
        ? "Portfolio video replaced successfully."
        : "Portfolio media uploaded successfully.",
      data: existingMedia || mediaItem,
    });
  } catch (error) {
<<<<<<< HEAD
    // Clean up the new asset if its database save failed.
=======
>>>>>>> origin/deployment
    if (uploadedPublicId && !savedToDatabase) {
      await cloudinary.uploader
        .destroy(uploadedPublicId, {
          resource_type: uploadedResourceType,
        })
        .catch(() => {});
    }

    return next(error);
  }
}

async function getMyPortfolioMedia(req, res, next) {
  try {
    // Check approved vendor first.
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
    }).select("portfolioMedia");

    if (vendor) {
      return res.status(200).json({
        success: true,
        data: {
          portfolioMedia: vendor.portfolioMedia || [],
        },
      });
    }

    // Otherwise, check onboarding vendor.
    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    }).select("portfolioMedia");

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile or onboarding application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        portfolioMedia: onboarding.portfolioMedia || [],
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteMyPortfolioMedia(req, res, next) {
  try {
    const { mediaId } = req.params;

    if (!mongoose.isValidObjectId(mediaId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid portfolio media ID.",
      });
    }

<<<<<<< HEAD
    // Find approved vendor first.
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
    });

    const onboarding = vendor
      ? null
      : await VendorOnboarding.findOne({
          userId: req.user.userId,
        });

    if (!vendor && !onboarding) {
=======
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
      deletedAt: null,
    });

    // Approved vendor: submit the removal for admin approval.
    if (vendor) {
      if (vendor.approvalStatus !== "approved" || vendor.isActive !== true) {
        return res.status(403).json({
          success: false,
          message: "Your vendor account is not currently active.",
        });
      }

      const currentMedia = vendor.portfolioMedia || [];

      const existingMedia = currentMedia.find(
        (media) => String(media._id) === String(mediaId),
      );

      if (!existingMedia) {
        return res.status(404).json({
          success: false,
          message: "Portfolio media not found.",
        });
      }

      let request = await VendorProfileChange.findOne({
        userId: req.user.userId,
        status: { $in: ["pending", "request_changes"] },
      });

      const existingChanges = request
        ? request.changes?.toObject
          ? request.changes.toObject()
          : request.changes || {}
        : {};

      const proposedMedia = Array.isArray(existingChanges.portfolioMedia)
        ? [...existingChanges.portfolioMedia]
        : currentMedia.map((media) => media.toObject());

      const proposedIndex = proposedMedia.findIndex(
        (media) => String(media._id) === String(mediaId),
      );

      if (proposedIndex === -1) {
        return res.status(404).json({
          success: false,
          message: "Portfolio media not found in the pending changes.",
        });
      }

      proposedMedia.splice(proposedIndex, 1);

      if (request) {
        request.changes = {
          ...existingChanges,
          portfolioMedia: proposedMedia,
        };

        request.status = "pending";
        request.reviewNote = "";
        request.rejectionReason = "";
        request.requestedFields = [];

        await request.save();
      } else {
        request = await VendorProfileChange.create({
          userId: req.user.userId,
          changes: {
            portfolioMedia: proposedMedia,
          },
        });
      }

      return res.status(200).json({
        success: true,
        message: "Portfolio removal submitted for admin approval.",
        data: {
          portfolioMedia: proposedMedia,
          requestId: request._id,
          status: request.status,
        },
      });
    }

    // Onboarding vendors can still delete immediately.
    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    });

    if (!onboarding) {
>>>>>>> origin/deployment
      return res.status(404).json({
        success: false,
        message: "Vendor profile or onboarding application not found.",
      });
    }
<<<<<<< HEAD
    if (!vendor && !["draft", "rejected"].includes(onboarding.status)) {
=======

    if (!["draft", "rejected"].includes(onboarding.status)) {
>>>>>>> origin/deployment
      return res.status(409).json({
        success: false,
        message:
          "Your application is locked because it has already been submitted for review.",
      });
    }

<<<<<<< HEAD
    const portfolioMedia = vendor
      ? vendor.portfolioMedia
      : onboarding.portfolioMedia;

    const media = portfolioMedia.id(mediaId);
=======
    const media = onboarding.portfolioMedia.id(mediaId);
>>>>>>> origin/deployment

    if (!media) {
      return res.status(404).json({
        success: false,
        message: "Portfolio media not found.",
      });
    }

<<<<<<< HEAD
    // Keep Cloudinary details before removing the subdocument.
    const publicId = media.publicId;
    const resourceType = media.resourceType;

    // Remove from MongoDB first.
    media.deleteOne();

    if (vendor) {
      await vendor.save();
    } else {
      await onboarding.save();
    }

    // Delete from Cloudinary after the database is updated.
    try {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
      });
    } catch (cloudinaryError) {
      console.error(
        "Portfolio Cloudinary cleanup failed:",
        cloudinaryError.message,
      );
    }
=======
    const publicId = media.publicId;
    const resourceType = media.resourceType;

    media.deleteOne();
    await onboarding.save();

    await cloudinary.uploader
      .destroy(publicId, {
        resource_type: resourceType,
      })
      .catch((error) => {
        console.error("Portfolio Cloudinary cleanup failed:", error.message);
      });
>>>>>>> origin/deployment

    return res.status(200).json({
      success: true,
      message: "Portfolio media deleted successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

// Upload a vendor brochure PDF.
<<<<<<< HEAD
=======

// Upload a vendor brochure PDF.
>>>>>>> origin/deployment
async function uploadMyBrochure(req, res, next) {
  let uploadedPublicId;
  let savedToDatabase = false;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a brochure PDF.",
      });
    }

    const title = String(req.body.title || "").trim();

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Please enter a brochure title.",
      });
    }

    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).json({
        success: false,
        message: "Only PDF brochures are allowed.",
      });
    }

    const vendor = await Vendor.findOne({
      userId: req.user.userId,
<<<<<<< HEAD
    });

=======
      deletedAt: null,
    });

    if (
      vendor &&
      (vendor.approvalStatus !== "approved" || vendor.isActive !== true)
    ) {
      return res.status(403).json({
        success: false,
        message: "Your vendor account is not currently active.",
      });
    }

>>>>>>> origin/deployment
    const onboarding = vendor
      ? null
      : await VendorOnboarding.findOne({
          userId: req.user.userId,
        });

    if (!vendor && !onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile or onboarding application not found.",
      });
    }
<<<<<<< HEAD
=======

>>>>>>> origin/deployment
    if (!vendor && !["draft", "rejected"].includes(onboarding.status)) {
      return res.status(409).json({
        success: false,
        message:
          "Your application is locked because it has already been submitted for review.",
      });
    }

    const { randomUUID } = require("crypto");

    const result = await uploadBuffer(req.file.buffer, {
      folder: "harevent/vendors/brochures",
      public_id: `${randomUUID()}.pdf`,
      resource_type: "raw",
      type: "upload",
      access_mode: "public",
    });
<<<<<<< HEAD
=======

>>>>>>> origin/deployment
    uploadedPublicId = result.public_id;

    const brochure = {
      title,
      publicId: result.public_id,
      secureUrl: result.secure_url,
      originalName: req.file.originalname,
      size: req.file.size,
      uploadedAt: new Date(),
    };

    if (vendor) {
<<<<<<< HEAD
      vendor.brochures.push(brochure);
      await vendor.save();
    } else {
      onboarding.brochures.push(brochure);
      await onboarding.save();
    }

=======
      // Store approved-vendor brochure changes for admin approval.
      let request = await VendorProfileChange.findOne({
        userId: req.user.userId,
        status: { $in: ["pending", "request_changes"] },
      });

      const existingChanges = request
        ? request.changes?.toObject
          ? request.changes.toObject()
          : request.changes || {}
        : {};

      const proposedBrochures = Array.isArray(existingChanges.brochures)
        ? [...existingChanges.brochures]
        : (vendor.brochures || []).map((item) => item.toObject());

      proposedBrochures.push(brochure);

      if (request) {
        request.changes = {
          ...existingChanges,
          brochures: proposedBrochures,
        };

        request.status = "pending";
        request.reviewNote = "";
        request.rejectionReason = "";
        request.requestedFields = [];

        await request.save();
      } else {
        request = await VendorProfileChange.create({
          userId: req.user.userId,
          changes: {
            brochures: proposedBrochures,
          },
        });
      }

      savedToDatabase = true;

      return res.status(201).json({
        success: true,
        message: "Brochure submitted for admin approval.",
        data: {
          brochure,
          brochures: proposedBrochures,
          requestId: request._id,
          status: request.status,
        },
      });
    }

    // Keep onboarding uploads immediate.
    onboarding.brochures.push(brochure);
    await onboarding.save();

>>>>>>> origin/deployment
    savedToDatabase = true;

    return res.status(201).json({
      success: true,
      message: "Brochure uploaded successfully.",
      data: { brochure },
    });
  } catch (error) {
    if (uploadedPublicId && !savedToDatabase) {
      await cloudinary.uploader
        .destroy(uploadedPublicId, {
          resource_type: "raw",
        })
        .catch(() => {});
    }

    return next(error);
  }
}

// Get vendor brochures.
async function getMyBrochures(req, res, next) {
  try {
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
    }).select("brochures");

    if (vendor) {
      return res.status(200).json({
        success: true,
        data: {
          brochures: vendor.brochures || [],
        },
      });
    }

    const onboarding = await VendorOnboarding.findOne({
      userId: req.user.userId,
    }).select("brochures");

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile or onboarding application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        brochures: onboarding.brochures || [],
      },
    });
  } catch (error) {
    return next(error);
  }
}

// View a vendor brochure PDF in the browser.
async function viewMyBrochure(req, res, next) {
  try {
    const { brochureId } = req.params;

    if (!mongoose.isValidObjectId(brochureId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid brochure ID.",
      });
    }

    const vendor = await Vendor.findOne({
      userId: req.user.userId,
    });

    const onboarding = vendor
      ? null
      : await VendorOnboarding.findOne({
          userId: req.user.userId,
        });

    if (!vendor && !onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile or onboarding application not found.",
      });
    }

    const brochures = vendor ? vendor.brochures : onboarding.brochures;

    const brochure = brochures.id(brochureId);

    if (!brochure || !brochure.publicId) {
      return res.status(404).json({
        success: false,
        message: "Brochure not found.",
      });
    }

    const fileUrl = cloudinary.url(brochure.publicId, {
      resource_type: "raw",
      type: "upload",
      secure: true,
    });

    const response = await fetch(fileUrl);

    if (!response.ok || !response.body) {
      return res.status(502).json({
        success: false,
        message: "Unable to retrieve brochure PDF.",
      });
    }

    res.status(200);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'inline; filename="brochure.pdf"');
    res.setHeader("Content-Length", response.headers.get("content-length"));
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");

    Readable.fromWeb(response.body).pipe(res);
  } catch (error) {
    return next(error);
  }
}

// Delete a vendor brochure.
<<<<<<< HEAD
=======

>>>>>>> origin/deployment
async function deleteMyBrochure(req, res, next) {
  try {
    const { brochureId } = req.params;

    if (!mongoose.isValidObjectId(brochureId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid brochure ID.",
      });
    }

    const vendor = await Vendor.findOne({
      userId: req.user.userId,
<<<<<<< HEAD
=======
      deletedAt: null,
>>>>>>> origin/deployment
    });

    const onboarding = vendor
      ? null
      : await VendorOnboarding.findOne({
          userId: req.user.userId,
        });

    if (!vendor && !onboarding) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile or onboarding application not found.",
      });
    }
<<<<<<< HEAD
    if (!vendor && !["draft", "rejected"].includes(onboarding.status)) {
=======

    // Approved vendors must submit brochure removals for admin approval.
    if (vendor) {
      if (vendor.approvalStatus !== "approved" || vendor.isActive !== true) {
        return res.status(403).json({
          success: false,
          message: "Your vendor account is not currently active.",
        });
      }

      let request = await VendorProfileChange.findOne({
        userId: req.user.userId,
        status: { $in: ["pending", "request_changes"] },
      });

      const existingChanges = request
        ? request.changes?.toObject
          ? request.changes.toObject()
          : request.changes || {}
        : {};

      const proposedBrochures = Array.isArray(existingChanges.brochures)
        ? [...existingChanges.brochures]
        : (vendor.brochures || []).map((item) => item.toObject());

      const brochureIndex = proposedBrochures.findIndex(
        (item) => String(item._id) === String(brochureId),
      );

      if (brochureIndex === -1) {
        return res.status(404).json({
          success: false,
          message: "Brochure not found.",
        });
      }

      const removedBrochure = proposedBrochures[brochureIndex];

      proposedBrochures.splice(brochureIndex, 1);

      const existsInLiveProfile = (vendor.brochures || []).some(
        (item) => String(item._id) === String(brochureId),
      );

      if (request) {
        request.changes = {
          ...existingChanges,
          brochures: proposedBrochures,
        };

        request.status = "pending";
        request.reviewNote = "";
        request.rejectionReason = "";
        request.requestedFields = [];

        await request.save();
      } else {
        request = await VendorProfileChange.create({
          userId: req.user.userId,
          changes: {
            brochures: proposedBrochures,
          },
        });
      }

      // A newly uploaded pending brochure can be cleaned up immediately.
      // Never delete a live brochure before admin approval.
      if (!existsInLiveProfile && removedBrochure.publicId) {
        await cloudinary.uploader
          .destroy(removedBrochure.publicId, {
            resource_type: "raw",
          })
          .catch((error) => {
            console.error("Brochure cleanup failed:", error.message);
          });
      }

      return res.status(200).json({
        success: true,
        message: "Brochure removal submitted for admin approval.",
        data: {
          requestId: request._id,
          status: request.status,
        },
      });
    }

    // Keep onboarding brochure deletion immediate.
    if (!["draft", "rejected"].includes(onboarding.status)) {
>>>>>>> origin/deployment
      return res.status(409).json({
        success: false,
        message:
          "Your application is locked because it has already been submitted for review.",
      });
    }

<<<<<<< HEAD
    const brochures = vendor ? vendor.brochures : onboarding.brochures;

=======
    const brochures = onboarding.brochures || [];
>>>>>>> origin/deployment
    const brochure = brochures.id(brochureId);

    if (!brochure) {
      return res.status(404).json({
        success: false,
        message: "Brochure not found.",
      });
    }

    const publicId = brochure.publicId;

    brochure.deleteOne();
<<<<<<< HEAD

    if (vendor) {
      await vendor.save();
    } else {
      await onboarding.save();
    }
=======
    await onboarding.save();
>>>>>>> origin/deployment

    await cloudinary.uploader
      .destroy(publicId, {
        resource_type: "raw",
      })
      .catch((error) => {
        console.error("Brochure cleanup failed:", error.message);
      });

    return res.status(200).json({
      success: true,
      message: "Brochure deleted successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  uploadVendorProfilePhoto,
  deleteVendorProfilePhoto,
  uploadVendorDocument,
  viewVendorDocument,
  deleteVendorDocument,
  uploadVendorPortfolioMedia,
  getMyPortfolioMedia,
  deleteMyPortfolioMedia,
  uploadMyBrochure,
  getMyBrochures,
  viewMyBrochure,
  deleteMyBrochure,
};
