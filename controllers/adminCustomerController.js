const {
  adminCustomerUpdateSchema,
} = require("../validators/adminCustomerValidator");
const mongoose = require("mongoose");
const User = require("../models/User");
const Customer = require("../models/Customer");
const Enquiry = require("../models/Enquiry");


// GET /api/admin/customers/stats
// Get customer dashboard statistics.
async function getCustomerStats(req, res, next) {
  try {
    const now = new Date();

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const customerFilter = {
      role: "customer",
    };

    const [
      totalCustomers,
      activeCustomers,
      newCustomersLast7Days,
      newCustomersLast30Days,
    ] = await Promise.all([
      User.countDocuments(customerFilter),

      User.countDocuments({
        ...customerFilter,
        accountStatus: "active",
      }),

      User.countDocuments({
        ...customerFilter,
        createdAt: { $gte: sevenDaysAgo, $lte: now },
      }),

      User.countDocuments({
        ...customerFilter,
        createdAt: { $gte: thirtyDaysAgo, $lte: now },
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalCustomers,
        activeCustomers,
        newCustomersLast7Days,
        newCustomersLast30Days,
      },
    });
  } catch (error) {
    return next(error);
  }
}


// GET /api/admin/customers
// List customers with search, filters and pagination.
async function getAllCustomers(req, res, next) {
  try {
    const {
      search,
      city,
      state,
      status,
      page = 1,
      limit = 10,
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    const allowedStatuses = ["active", "suspended", "disabled"];
    const allowedLimits = [10, 20, 50];

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !allowedLimits.includes(limitNumber) ||
      (status && !allowedStatuses.includes(status))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status or pagination parameters.",
      });
    }

    // Only customer accounts should appear.
    const userFilter = {
      role: "customer",
    };

    // Filter by account status.
    if (status) {
      userFilter.accountStatus = status;
    }

    // Search by name, mobile number or email.
    if (search) {
      const trimmedSearch = search.trim();

      const escapedSearch = trimmedSearch.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const searchRegex = new RegExp(escapedSearch, "i");

      userFilter.$or = [
        { fullName: searchRegex },
        { phoneNumber: searchRegex },
        { email: searchRegex },
      ];
    }

    const matchingUsers = await User.find(userFilter)
      .select("_id")
      .lean();

    const matchingUserIds = matchingUsers.map(
      (user) => user._id
    );

    // Search by Customer._id, not User._id.
    if (search && mongoose.isValidObjectId(search.trim())) {
      const customer = await Customer.findById(
        search.trim()
      )
        .select("userId")
        .lean();

      if (customer) {
        // Confirm the associated user is a customer
        // and satisfies the selected status filter.
        const matchingCustomerUser = await User.findOne({
          ...userFilter,
          _id: customer.userId,
        })
          .select("_id")
          .lean();

        if (
          matchingCustomerUser &&
          !matchingUserIds.some(
            (id) => id.toString() === matchingCustomerUser._id.toString()
          )
        ) {
          matchingUserIds.push(matchingCustomerUser._id);
        }
      }
    }

    const customerFilter = {
      userId: {
        $in: matchingUserIds,
      },
    };

    // Filter by city.
    if (city) {
      const escapedCity = city.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      customerFilter.city = new RegExp(
        `^${escapedCity}$`,
        "i"
      );
    }

    // Filter by state.
    if (state) {
      const escapedState = state.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      customerFilter.state = new RegExp(
        `^${escapedState}$`,
        "i"
      );
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [customers, total] = await Promise.all([
      Customer.find(customerFilter)
        .populate({
          path: "userId",
          select:
            "fullName email phoneNumber accountStatus createdAt lastLoginAt",
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      Customer.countDocuments(customerFilter),
    ]);

    return res.status(200).json({
      success: true,
      count: customers.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: customers,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/admin/customers/:id
// Get customer profile and enquiry history.
async function getCustomerById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const customer = await Customer.findOne({
      _id: id,
    })
      .populate({
        path: "userId",
        match: {
          role: "customer",
        },
        select:
          "fullName email phoneNumber accountStatus createdAt lastLoginAt",
      })
      .lean();

    if (!customer || !customer.userId) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const [enquiries, totalEnquiries] = await Promise.all([
      Enquiry.find({
        customerId: customer._id,
      })
        .populate({
          path: "vendorId",
          select: "businessName",
        })
        .populate({
          path: "eventTypeId",
          select: "name",
        })
        .sort({ createdAt: -1 })
        .lean(),

      Enquiry.countDocuments({
        customerId: customer._id,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        ...customer,
        totalEnquiries,
        enquiryHistory: enquiries,
      },
    });
  } catch (error) {
    return next(error);
  }
}


// PATCH /api/admin/customers/:id
// Admin updates editable customer profile fields.
async function updateCustomerProfile(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const validation = adminCustomerUpdateSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer profile data.",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const updates = validation.data;

    const customer = await Customer.findById(id).populate({
      path: "userId",
      match: {
        role: "customer",
      },
      select: "fullName email phoneNumber accountStatus",
    });

    if (!customer || !customer.userId) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    // Update full name in the User model.
    if (Object.prototype.hasOwnProperty.call(updates, "fullName")) {
      customer.userId.fullName = updates.fullName;
      await customer.userId.save();
    }

    // Update customer-specific fields in the Customer model.
    const customerFields = ["city", "state", "profileImageUrl"];

    let customerChanged = false;

    for (const field of customerFields) {
      if (Object.prototype.hasOwnProperty.call(updates, field)) {
        customer[field] = updates[field];
        customerChanged = true;
      }
    }

    if (customerChanged) {
      await customer.save();
    }

    return res.status(200).json({
      success: true,
      message: "Customer profile updated successfully.",
      data: {
        ...customer.toObject(),
        userId: customer.userId,
      },
    });
  } catch (error) {
    return next(error);
  }
}


// PATCH /api/admin/customers/:id/:action
// Activate, deactivate, block or unblock a customer.
async function updateCustomerStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { action } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const transitions = {
      activate: {
        from: ["suspended"],
        to: "active",
        message: "Customer account activated successfully.",
      },
      deactivate: {
        from: ["active"],
        to: "suspended",
        message: "Customer account suspended successfully.",
      },
      block: {
        from: ["active", "suspended"],
        to: "disabled",
        message: "Customer account blocked successfully.",
      },
      unblock: {
        from: ["disabled"],
        to: "active",
        message: "Customer account unblocked successfully.",
      },
    };

    const transition = transitions[action];

    if (!transition) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer status action.",
      });
    }

    const customer = await Customer.findById(id).populate({
      path: "userId",
      match: {
        role: "customer",
      },
      select:
        "fullName email phoneNumber accountStatus",
    });

    if (!customer || !customer.userId) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const currentStatus = customer.userId.accountStatus;

    if (!transition.from.includes(currentStatus)) {
      return res.status(409).json({
        success: false,
        message: `Cannot ${action} customer account from ${currentStatus} status.`,
      });
    }

    // Atomic update prevents concurrent status changes.
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: customer.userId._id,
        role: "customer",
        accountStatus: currentStatus,
      },
      {
        $set: {
          accountStatus: transition.to,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select(
      "fullName email phoneNumber accountStatus"
    );

    if (!updatedUser) {
      return res.status(409).json({
        success: false,
        message:
          "Customer status changed by another request. Please refresh and try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: transition.message,
      data: {
        customerId: customer._id,
        user: updatedUser,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCustomerStats,
  getAllCustomers,
  getCustomerById,
  updateCustomerProfile,
  updateCustomerStatus,
};
