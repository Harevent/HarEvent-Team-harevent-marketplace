const mongoose = require("mongoose");

const Vendor = require("../models/Vendor");
const VendorOnboarding = require("../models/VendorOnboarding");
const VendorService = require("../models/VendorService");

// Normalize both legacy strings and the new custom-service objects.
function normalizeCustomServices(services = []) {
  return services.map((service) => {
    if (typeof service === "string") {
      return {
        name: service,
        showOnCustomerPage: true,
      };
    }

    return {
      name: service.name,
      showOnCustomerPage: service.showOnCustomerPage ?? true,
    };
  });
}

// GET: Fetch services available to the authenticated vendor.
async function getMyVendorServices(req, res, next) {
  try {
    const vendor = await Vendor.findOne({
      userId: req.user.userId,
      deletedAt: null,
    })
      .select("categoryIds selectedVendorServiceIds customServices")
      .lean();

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor profile not found.",
      });
    }

    const services = await VendorService.find({
      categoryId: { $in: vendor.categoryIds },
      isActive: true,
    })
      .select("name slug categoryId description sortOrder")
      .populate("categoryId", "name slug")
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        services,
        selectedVendorServiceIds: vendor.selectedVendorServiceIds || [],
        customServices: normalizeCustomServices(vendor.customServices || []),
      },
    });
  } catch (error) {
    return next(error);
  }
}

// PUT: Save the authenticated vendor's selected services.
async function updateMyVendorServices(req, res, next) {
  try {
<<<<<<< HEAD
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
=======
>>>>>>> origin/deployment
    const { serviceIds, customServices } = req.body;

    if (
      customServices !== undefined &&
      (!Array.isArray(customServices) ||
        customServices.some((service) => {
          if (typeof service === "string") {
            return service.trim().length < 3;
          }

          return (
            !service ||
            typeof service !== "object" ||
            typeof service.name !== "string" ||
            service.name.trim().length < 3 ||
            (service.showOnCustomerPage !== undefined &&
              typeof service.showOnCustomerPage !== "boolean")
          );
        }))
    ) {
      return res.status(400).json({
        success: false,
        message: "Custom service names must be at least 3 characters.",
      });
    }

    const cleanedCustomServices = [];

    if (customServices !== undefined) {
      const seenNames = new Set();

      for (const service of customServices) {
        const normalized =
          typeof service === "string"
            ? {
                name: service.trim(),
                showOnCustomerPage: true,
              }
            : {
                name: service.name.trim(),
                showOnCustomerPage: service.showOnCustomerPage ?? true,
              };

        const key = normalized.name.toLowerCase();

        if (!seenNames.has(key)) {
          seenNames.add(key);
          cleanedCustomServices.push(normalized);
        }
      }
    }

    if (
      !Array.isArray(serviceIds) ||
      serviceIds.some((id) => !mongoose.isValidObjectId(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid array of service IDs.",
      });
    }

    const uniqueServiceIds = [
      ...new Set(serviceIds.map((id) => id.toString())),
    ];

    if (uniqueServiceIds.length !== serviceIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate service IDs are not allowed.",
      });
    }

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

    const validServices = await VendorService.find({
      _id: { $in: uniqueServiceIds },
      categoryId: { $in: vendor.categoryIds },
      isActive: true,
    }).select("_id");

    if (validServices.length !== uniqueServiceIds.length) {
      return res.status(400).json({
        success: false,
        message:
          "One or more services are invalid, inactive, or do not belong to your categories.",
      });
    }

    vendor.selectedVendorServiceIds = uniqueServiceIds;

    if (customServices !== undefined) {
      vendor.customServices = cleanedCustomServices;
    }

    await vendor.save();

    return res.status(200).json({
      success: true,
      message: "Vendor services updated successfully.",
      data: {
        selectedVendorServiceIds: vendor.selectedVendorServiceIds,
        customServices: normalizeCustomServices(vendor.customServices || []),
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getMyVendorServices,
  updateMyVendorServices,
};
