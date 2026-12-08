const Vendor = require("../models/Vendor");
const cloudinary = require("../config/cloudinary");
const uploadBuffer = require("../utils/cloudinaryUpload");
const VendorProfileChange = require("../models/VendorProfileChange");
const VendorOnboarding = require("../models/VendorOnboarding");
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
      folder: "harevent/vendors/profiles",
      resource_type: "image",
      transformation: [
        { width: 1200, height: 800, crop: "limit" },
        { quality: "auto" },
        { fetch_format: "auto" },
      ],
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
async function uploadVendorPortfolioMedia(req, res, next) {
  let uploadedPublicId;
  let savedToDatabase = false;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a photo or video.",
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
        message: "Application is already submitted for review.",
      });
    }

    const resourceType = req.file.mimetype.startsWith("video/")
      ? "video"
      : "image";

    const result = await uploadBuffer(req.file.buffer, {
      folder: "harevent/vendors/portfolio",
      resource_type: resourceType,
    });

    uploadedPublicId = result.public_id;

    onboarding.portfolioMedia.push({
      publicId: result.public_id,
      secureUrl: result.secure_url,
      resourceType,
      originalName: req.file.originalname,
      uploadedAt: new Date(),
    });

    await onboarding.save();
    savedToDatabase = true;

    return res.status(201).json({
      success: true,
      message: "Portfolio media uploaded successfully.",
      data: onboarding.portfolioMedia[onboarding.portfolioMedia.length - 1],
    });
  } catch (error) {
    if (uploadedPublicId && !savedToDatabase) {
      await cloudinary.uploader
        .destroy(uploadedPublicId, {
          resource_type: req.file?.mimetype.startsWith("video/")
            ? "video"
            : "image",
        })
        .catch(() => {});
    }

    return next(error);
  }
}

module.exports = {
  uploadVendorProfilePhoto,
  uploadVendorDocument,
  uploadVendorPortfolioMedia,
};
