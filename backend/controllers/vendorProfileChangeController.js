const VendorProfileChange = require("../models/VendorProfileChange");

const ALLOWED_FIELDS = [
  "businessName",
  "ownerName",
  "category",
  "mobile",
  "whatsapp",
  "email",
  "addressLine",
  "addressCity",
  "district",
  "state",
  "pincode",
  "cities",
  "startingPrice",
  "experienceYears",
  "description",
  "website",
  "instagram",
  "facebook",
  "typicalResponseTime",
];

async function submitVendorProfileChange(req, res, next) {
  try {
    const { userId } = req.user;
    const body = req.body || {};

    // Accept only fields defined for vendor profile changes.
    const changes = {};

    for (const field of ALLOWED_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) {
        continue;
      }

      const value = body[field];

      if (field === "cities") {
        if (
          !Array.isArray(value) ||
          !value.every(
            (city) => typeof city === "string" && city.trim().length > 0,
          )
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

      if (typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a string.`,
        });
      }

      changes[field] = value.trim();
    }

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
    // Handles two simultaneous submissions for the same vendor.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A profile change request is already being submitted. Please try again.",
      });
    }

    return next(error);
  }
}
async function getVendorProfileChangeStatus(req, res, next) {
  try {
    const { userId } = req.user;

    const request = await VendorProfileChange.findOne({
      userId,
      status: "pending",
    }).select("changes status createdAt updatedAt");

    return res.status(200).json({
      success: true,
      data: request
        ? {
            status: request.status,
            changes: request.changes,
            submittedAt: request.createdAt,
            updatedAt: request.updatedAt,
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
