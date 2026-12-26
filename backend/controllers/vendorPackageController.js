const mongoose = require("mongoose");
<<<<<<< HEAD
=======
const Vendor = require("../models/Vendor");
>>>>>>> origin/deployment
const VendorPackage = require("../models/VendorPackage");
const VendorOnboarding = require("../models/VendorOnboarding");

async function isPackageEditingLocked(req, res) {
<<<<<<< HEAD
  const onboarding = await VendorOnboarding.findOne({
    userId: req.user.userId,
  }).select("status");

=======
  const userId = req.user.userId;

  const [onboarding, vendor] = await Promise.all([
    VendorOnboarding.findOne({ userId }).select("status"),

    Vendor.findOne({
      userId,
      deletedAt: null,
    }).select("approvalStatus isActive"),
  ]);

  // Once approved, vendors can freely manage their packages.
  if (
    vendor &&
    vendor.approvalStatus === "approved" &&
    vendor.isActive === true
  ) {
    return false;
  }

  // Before approval, preserve the original onboarding restrictions.
>>>>>>> origin/deployment
  if (onboarding && !["draft", "rejected"].includes(onboarding.status)) {
    res.status(409).json({
      success: false,
      message:
        "Your application is locked because it has already been submitted for review.",
    });

    return true;
  }

  return false;
}

// GET: Fetch packages belonging to the authenticated user.
async function getMyPackages(req, res, next) {
  try {
    const packages = await VendorPackage.find({
      userId: req.user.userId,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: packages.map((pkg) => ({
        ...pkg,
        id: pkg._id.toString(),
      })),
    });
  } catch (error) {
    return next(error);
  }
}

// POST: Create a package.
async function createMyPackage(req, res, next) {
  try {
    if (await isPackageEditingLocked(req, res)) return;
    const { name, price, inclusions } = req.body;

    const validationError = validatePackageInput({
      name,
      price,
      inclusions,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const newPackage = await VendorPackage.create({
      userId: req.user.userId,
      name: name.trim(),
      price: Number(price),
      inclusions: cleanInclusions(inclusions),
      published: false,
    });

    return res.status(201).json({
      success: true,
      message: "Package created successfully.",
      data: {
        ...newPackage.toObject(),
        id: newPackage._id.toString(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

// PUT: Update a package belonging to the authenticated user.
async function updateMyPackage(req, res, next) {
  try {
    if (await isPackageEditingLocked(req, res)) return;
    const { packageId } = req.params;
    const { name, price, inclusions } = req.body;

    if (!mongoose.isValidObjectId(packageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID.",
      });
    }

    const validationError = validatePackageInput({
      name,
      price,
      inclusions,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const updatedPackage = await VendorPackage.findOneAndUpdate(
      {
        _id: packageId,
        userId: req.user.userId,
      },
      {
        $set: {
          name: name.trim(),
          price: Number(price),
          inclusions: cleanInclusions(inclusions),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Package updated successfully.",
      data: {
        ...updatedPackage.toObject(),
        id: updatedPackage._id.toString(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE: Delete a package belonging to the authenticated user.
async function deleteMyPackage(req, res, next) {
  try {
    if (await isPackageEditingLocked(req, res)) return;
    const { packageId } = req.params;

    if (!mongoose.isValidObjectId(packageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID.",
      });
    }

    const deletedPackage = await VendorPackage.findOneAndDelete({
      _id: packageId,
      userId: req.user.userId,
    });

    if (!deletedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH: Publish or unpublish a package.
async function toggleMyPackagePublish(req, res, next) {
  try {
    if (await isPackageEditingLocked(req, res)) return;
    const { packageId } = req.params;
    const { published } = req.body;

    if (!mongoose.isValidObjectId(packageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID.",
      });
    }

    if (typeof published !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Published must be true or false.",
      });
    }

    const updatedPackage = await VendorPackage.findOneAndUpdate(
      {
        _id: packageId,
        userId: req.user.userId,
      },
      {
        $set: { published },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: published
        ? "Package published successfully."
        : "Package unpublished successfully.",
      data: {
        ...updatedPackage.toObject(),
        id: updatedPackage._id.toString(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

// Shared validation.
function validatePackageInput({ name, price, inclusions }) {
  if (typeof name !== "string" || name.trim().length < 3) {
    return "Package name must contain at least 3 characters.";
  }

  if (name.trim().length > 100) {
    return "Package name cannot exceed 100 characters.";
  }

  if (
    price === "" ||
    price === null ||
    price === undefined ||
    !Number.isFinite(Number(price)) ||
    Number(price) <= 0
  ) {
    return "Enter a valid package price.";
  }

  if (
    !Array.isArray(inclusions) ||
    inclusions.length === 0 ||
    inclusions.some((item) => typeof item !== "string" || !item.trim())
  ) {
    return "Add at least one valid package inclusion.";
  }

  return null;
}

function cleanInclusions(inclusions) {
  return inclusions.map((item) => item.trim()).filter(Boolean);
}

module.exports = {
  getMyPackages,
  createMyPackage,
  updateMyPackage,
  deleteMyPackage,
  toggleMyPackagePublish,
};
