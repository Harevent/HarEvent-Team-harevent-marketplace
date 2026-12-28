
const {
  adminCustomerUpdateSchema,
} = require("../validators/adminCustomerValidator");
const mongoose = require("mongoose");
const User = require("../models/User");
const Customer = require("../models/Customer");
const Enquiry = require("../models/Enquiry");

// GET /api/admin/customers/stats
// Customer dashboard statistics.
async function getCustomerStats(req, res, next) {
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const customerFilter = { role: "customer" };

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

// GET /api/admin/customers/stats/cities
// Customer count grouped by city.
async function getCustomerCityStats(req, res, next) {
  try {
    const cityStats = await Customer.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $match: {
          "user.role": "customer",
          city: { $exists: true, $nin: ["", null] },
        },
      },
      {
        $group: {
          _id: {
            $toLower: { $trim: { input: "$city" } },
          },
          city: { $first: "$city" },
          totalCustomers: { $sum: 1 },
        },
      },
      { $sort: { totalCustomers: -1, city: 1 } },
      {
        $project: {
          _id: 0,
          city: 1,
          totalCustomers: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      count: cityStats.length,
      data: cityStats,
    });
  } catch (error) {
    return next(error);
  }
}


// Build shared filters for customer listing and CSV export.
async function buildCustomerFilter({ search, city, state, status }) {
  const userFilter = { role: "customer" };

  if (status) {
    userFilter.accountStatus = status;
  }

  let searchRegex = null;

  if (search && search.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    searchRegex = new RegExp(escapedSearch, "i");

    userFilter.$or = [
      { fullName: searchRegex },
      { phoneNumber: searchRegex },
      { email: searchRegex },
    ];
  }

  const matchingUsers = await User.find(userFilter)
    .select("_id")
    .lean();

  const matchingUserIds = matchingUsers.map((user) => user._id);

  // Search by public Customer ID.
  if (searchRegex) {
    const publicIdCustomer = await Customer.findOne({
      publicCustomerId: searchRegex,
    })
      .select("userId")
      .lean();

    if (publicIdCustomer) {
      const matchingUser = await User.findOne({
        _id: publicIdCustomer.userId,
        role: "customer",
        ...(status ? { accountStatus: status } : {}),
      })
        .select("_id")
        .lean();

      if (
        matchingUser &&
        !matchingUserIds.some(
          (id) => id.toString() === matchingUser._id.toString()
        )
      ) {
        matchingUserIds.push(matchingUser._id);
      }
    }
  }

  // Search by MongoDB Customer ID.
  if (search && mongoose.isValidObjectId(search.trim())) {
    const customer = await Customer.findById(search.trim())
      .select("userId")
      .lean();

    if (customer) {
      const matchingUser = await User.findOne({
        ...userFilter,
        _id: customer.userId,
      })
        .select("_id")
        .lean();

      if (
        matchingUser &&
        !matchingUserIds.some(
          (id) => id.toString() === matchingUser._id.toString()
        )
      ) {
        matchingUserIds.push(matchingUser._id);
      }
    }
  }

  const customerFilter = {
    userId: { $in: matchingUserIds },
  };

  if (city) {
    const escapedCity = city.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    customerFilter.city = new RegExp(`^${escapedCity}$`, "i");
  }

  if (state) {
    const escapedState = state.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    customerFilter.state = new RegExp(`^${escapedState}$`, "i");
  }

  return customerFilter;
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

    // Validate pagination and status parameters.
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

    // Reuse shared customer filters.
    const customerFilter = await buildCustomerFilter({
      search,
      city,
      state,
      status,
    });

    const skip = (pageNumber - 1) * limitNumber;

    // Fetch customers and total count.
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


// GET /api/admin/customers/export
// Export all filtered customers as an Excel-compatible CSV file.
async function exportCustomers(req, res, next) {
  try {
    const { search, city, state, status } = req.query;

    const allowedStatuses = ["active", "suspended", "disabled"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer status.",
      });
    }

    const customerFilter = await buildCustomerFilter({
      search,
      city,
      state,
      status,
    });

    const customers = await Customer.find(customerFilter)
      .populate({
        path: "userId",
        select: "fullName email phoneNumber accountStatus createdAt",
      })
      .sort({ createdAt: -1 })
      .lean();

    const headers = [
      "Public Customer ID",
      "MongoDB Customer ID",
      "Name",
      "Email",
      "Mobile",
      "City",
      "State",
      "Account Status",
      "Registration Date",
    ];

    // Escape CSV values and protect against spreadsheet formula injection.
    const escapeCsvValue = (value) => {
      let text = value == null ? "" : String(value);

      if (/^[\t\r\n]/.test(text) || /^[\s]*[=+\-@]/.test(text)) {
        text = `'${text}`;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = customers.map((customer) => {
      const user = customer.userId || {};

      const registrationDate = user.createdAt
        ? new Date(user.createdAt).toISOString()
        : "";

      return [
        customer.publicCustomerId,
        customer._id,
        user.fullName,
        user.email,
        user.phoneNumber,
        customer.city,
        customer.state,
        user.accountStatus,
        registrationDate,
      ];
    });

    const csvContent = [
      headers.map(escapeCsvValue).join(","),
      ...rows.map((row) => row.map(escapeCsvValue).join(",")),
    ].join("\r\n");

    // UTF-8 BOM improves compatibility with Microsoft Excel.
    const csvFile = "\uFEFF" + csvContent;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="harevent-customers.csv"'
    );

    return res.status(200).send(csvFile);
  } catch (error) {
    return next(error);
  }
}

// GET /api/admin/customers/:id
// Get customer profile and enquiry history by MongoDB ID or public ID.
async function getCustomerById(req, res, next) {
  try {
    const trimmedId = req.params.id.trim();
    const isMongoId = mongoose.isValidObjectId(trimmedId);
    const isPublicId = /^HEC\d+$/i.test(trimmedId);

    if (!isMongoId && !isPublicId) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const customerQuery = isMongoId
      ? { _id: trimmedId }
      : { publicCustomerId: trimmedId.toUpperCase() };

    const customer = await Customer.findOne(customerQuery)
      .populate({
        path: "userId",
        match: { role: "customer" },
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
      Enquiry.find({ customerId: customer._id })
        .populate({ path: "vendorId", select: "businessName" })
        .populate({ path: "eventTypeId", select: "name" })
        .sort({ createdAt: -1 })
        .lean(),
      Enquiry.countDocuments({ customerId: customer._id }),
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
// Update editable customer profile fields.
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
      match: { role: "customer" },
      select: "fullName email phoneNumber accountStatus",
    });

    if (!customer || !customer.userId) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    if (Object.hasOwn(updates, "fullName")) {
      customer.userId.fullName = updates.fullName;
      await customer.userId.save();
    }

    const customerFields = ["city", "state", "profileImageUrl"];
    let customerChanged = false;

    for (const field of customerFields) {
      if (Object.hasOwn(updates, field)) {
        customer[field] = updates[field];
        customerChanged = true;
      }
    }

    if (customerChanged) await customer.save();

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
// Activate, deactivate, block or unblock customer.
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
      match: { role: "customer" },
      select: "fullName email phoneNumber accountStatus",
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

   const updatedUser = await User.findOneAndUpdate(
  {
    _id: customer.userId._id,
    role: "customer",
    accountStatus: currentStatus,
  },
  { $set: { accountStatus: transition.to } },
  { returnDocument: "after", runValidators: true }
).select("fullName email phoneNumber accountStatus");

if (!updatedUser) {
  return res.status(400);
}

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
  getCustomerCityStats,
  getAllCustomers,
  exportCustomers,
  getCustomerById,
  updateCustomerProfile,
  updateCustomerStatus,
};
