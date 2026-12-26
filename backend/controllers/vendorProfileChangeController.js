const VendorProfileChange = require("../models/VendorProfileChange");
<<<<<<< HEAD
=======
const Vendor = require("../models/Vendor");
const User = require("../models/User");
const Category = require("../models/Category");
>>>>>>> origin/deployment

const ALLOWED_FIELDS = [
  "businessName",
  "ownerName",
<<<<<<< HEAD
  "category",
  "mobile",
  "whatsapp",
  "email",
=======
  "whatsapp",
>>>>>>> origin/deployment
  "addressLine",
  "addressCity",
  "district",
  "state",
  "pincode",
  "cities",
  "startingPrice",
  "experienceYears",
<<<<<<< HEAD
  "description",
  "website",
  "instagram",
  "facebook",
  "typicalResponseTime",
=======
  "profilePhoto",
>>>>>>> origin/deployment
];

async function submitVendorProfileChange(req, res, next) {
  try {
    const { userId } = req.user;
    const body = req.body || {};

<<<<<<< HEAD
    // Accept only fields defined for vendor profile changes.
    const changes = {};

    for (const field of ALLOWED_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) {
        continue;
      }

      const value = body[field];
=======
    const vendor = await Vendor.findOne({ userId, deletedAt: null });

    if (
      !vendor ||
      vendor.approvalStatus !== "approved" ||
      vendor.isActive !== true
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Only active, approved vendors can submit profile change requests.",
      });
    }

    const [user, category] = await Promise.all([
      User.findById(userId).select("fullName"),
      vendor.categoryIds?.length
        ? Category.findById(vendor.categoryIds[0]).select("name")
        : Promise.resolve(null),
    ]);

    const currentValues = {
      businessName: vendor.businessName || "",
      ownerName: vendor.ownerName || user?.fullName || "",
      category: category?.name || "",
      mobile: vendor.contactPhone || "",
      whatsapp: vendor.whatsapp || "",
      email: vendor.contactEmail || "",
      addressLine: vendor.location?.address || "",
      addressCity: vendor.location?.city || "",
      district: vendor.district || "",
      state: vendor.location?.state || "",
      pincode: vendor.pincode || "",
      cities: vendor.serviceAreas || [],
      startingPrice: vendor.startingPrice ?? null,
      experienceYears: vendor.experienceYears || "",
      description: vendor.description || "",
      profilePhoto: {
        publicId: vendor.profilePhoto?.publicId || "",
        secureUrl: vendor.profilePhoto?.secureUrl || "",
      },
      website: vendor.website || "",
      instagram: vendor.instagram || "",
      facebook: vendor.facebook || "",
      typicalResponseTime: vendor.typicalResponseTime || "Within 6 hours",
    };

    console.log("EXPERIENCE DEBUG:", {
      vendorId: vendor._id,
      currentExperienceYears: vendor.experienceYears,
    });

    const changes = {};

    for (const field of ALLOWED_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) continue;

      const value = body[field];
      if (field === "profilePhoto") {
        if (
          !value ||
          typeof value !== "object" ||
          Array.isArray(value) ||
          typeof value.publicId !== "string" ||
          typeof value.secureUrl !== "string" ||
          !value.publicId.trim() ||
          !value.secureUrl.trim()
        ) {
          return res.status(400).json({
            success: false,
            message: "A valid profile photo is required.",
          });
        }

        changes.profilePhoto = {
          publicId: value.publicId.trim(),
          secureUrl: value.secureUrl.trim(),
        };

        continue;
      }
>>>>>>> origin/deployment

      if (field === "cities") {
        if (
          !Array.isArray(value) ||
<<<<<<< HEAD
          !value.every(
            (city) => typeof city === "string" && city.trim().length > 0,
          )
=======
          !value.every((city) => typeof city === "string" && city.trim())
>>>>>>> origin/deployment
        ) {
          return res.status(400).json({
            success: false,
            message: "Cities must be an array of non-empty strings.",
          });
        }

        changes.cities = [...new Set(value.map((city) => city.trim()))];
        continue;
      }

      if (field === "startingPrice") {
        if (value === "" || value === null) {
          changes.startingPrice = null;
          continue;
        }

        const price = Number(value);

        if (!Number.isFinite(price) || price < 0) {
          return res.status(400).json({
            success: false,
            message: "Starting price must be a valid non-negative number.",
          });
        }

        changes.startingPrice = price;
        continue;
      }

<<<<<<< HEAD
=======
      if (field === "experienceYears") {
        if (typeof value !== "string" || !value.trim()) {
          return res.status(400).json({
            success: false,
            message: "Please enter valid years of experience.",
          });
        }

        changes[field] = value.trim();
        continue;
      }

>>>>>>> origin/deployment
      if (typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a string.`,
        });
      }

      changes[field] = value.trim();
    }

<<<<<<< HEAD
    if (Object.keys(changes).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one profile change.",
      });
    }

    // Update an existing pending request instead of creating duplicates.
    let request = await VendorProfileChange.findOne({
      userId,
      status: "pending",
    });

    if (request) {
      request.changes = {
        ...request.changes.toObject(),
        ...changes,
      };

=======
    // Remove fields that have not actually changed.
    console.log("PROFILE CHANGE COMPARISON:", {
      submittedExperienceYears: req.body?.experienceYears,
      normalizedExperienceYears: changes.experienceYears,
      currentExperienceYears: currentValues.experienceYears,
    });

    for (const field of Object.keys(changes)) {
      const current = currentValues[field];
      const proposed = changes[field];

      const unchanged =
        field === "cities"
          ? JSON.stringify([...(current || [])].sort()) ===
            JSON.stringify([...(proposed || [])].sort())
          : field === "profilePhoto"
            ? current?.publicId === proposed?.publicId &&
              current?.secureUrl === proposed?.secureUrl
            : field === "startingPrice"
              ? Number(current ?? 0) === Number(proposed ?? 0)
              : String(current ?? "").trim() === String(proposed ?? "").trim();

      if (unchanged) delete changes[field];
    }

    if (!Object.keys(changes).length) {
      return res.status(400).json({
        success: false,
        message: "No profile changes detected.",
      });
    }

    // Update an existing pending request rather than creating duplicates.
    let request = await VendorProfileChange.findOne({
      userId,
      status: { $in: ["pending", "request_changes"] },
    });
    if (request) {
      request.status = "pending";
      request.reviewNote = "";
      request.rejectionReason = "";
      request.requestedFields = [];

      const existingChanges = request.changes?.toObject
        ? request.changes.toObject()
        : request.changes || {};

      // Preserve profile photo requests because photo changes
      // are submitted separately through the photo upload/delete endpoints.
      for (const field of Object.keys(existingChanges)) {
        if (
          field !== "profilePhoto" &&
          !Object.prototype.hasOwnProperty.call(changes, field)
        ) {
          delete existingChanges[field];
        }
      }

      request.changes = {
        ...existingChanges,
        ...changes,
      };

      // Prevent an empty pending request.
      if (!Object.keys(request.changes).length) {
        await request.deleteOne();

        return res.status(200).json({
          success: true,
          message: "Your pending profile changes have been cancelled.",
          data: null,
        });
      }

>>>>>>> origin/deployment
      await request.save();
    } else {
      request = await VendorProfileChange.create({
        userId,
        changes,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your profile changes have been submitted for admin approval.",
      data: {
        requestId: request._id,
        status: request.status,
        changes: request.changes,
        submittedAt: request.createdAt,
        updatedAt: request.updatedAt,
      },
    });
  } catch (error) {
<<<<<<< HEAD
    // Handles two simultaneous submissions for the same vendor.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A profile change request is already being submitted. Please try again.",
=======
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A profile change request is already being submitted.",
>>>>>>> origin/deployment
      });
    }

    return next(error);
  }
}
<<<<<<< HEAD
=======

>>>>>>> origin/deployment
async function getVendorProfileChangeStatus(req, res, next) {
  try {
    const { userId } = req.user;

    const request = await VendorProfileChange.findOne({
      userId,
<<<<<<< HEAD
      status: "pending",
    }).select("changes status createdAt updatedAt");
=======
      status: { $in: ["pending", "request_changes"] },
    })
      .sort({ updatedAt: -1 })
      .select(
        "changes status createdAt updatedAt rejectionReason reviewNote requestedFields",
      );
>>>>>>> origin/deployment

    return res.status(200).json({
      success: true,
      data: request
        ? {
            status: request.status,
            changes: request.changes,
            submittedAt: request.createdAt,
            updatedAt: request.updatedAt,
<<<<<<< HEAD
=======
            rejectionReason: request.rejectionReason,
            reviewNote: request.reviewNote,
            requestedFields: request.requestedFields,
>>>>>>> origin/deployment
          }
        : null,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  submitVendorProfileChange,
  getVendorProfileChangeStatus,
};
