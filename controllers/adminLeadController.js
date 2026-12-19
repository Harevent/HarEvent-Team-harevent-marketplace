
const mongoose = require("mongoose");

const Enquiry = require("../models/Enquiry");
const LeadAssignment = require("../models/LeadAssignment");
const Customer = require("../models/Customer");
const Vendor = require("../models/Vendor");

const ENQUIRY_STATUSES = [
  "pending",
  "viewed",
  "accepted",
  "rejected",
  "cancelled",
];

const ASSIGNMENT_STATUSES = [
  "assigned",
  "contacted",
  "follow_up_required",
  "converted",
  "lost",
  "cancelled",
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function createRegex(value) {
  return {
    $regex: escapeRegex(value.trim()),
    $options: "i",
  };
}

// GET: Admin lead dashboard statistics.
async function getLeadDashboardStats(req, res, next) {
  try {
    const [
      totalLeads,
      pendingEnquiries,
      viewedEnquiries,
      acceptedEnquiries,
      rejectedEnquiries,
      cancelledEnquiries,
      assignmentStats,
    ] = await Promise.all([
      Enquiry.countDocuments({}),
      Enquiry.countDocuments({ status: "pending" }),
      Enquiry.countDocuments({ status: "viewed" }),
      Enquiry.countDocuments({ status: "accepted" }),
      Enquiry.countDocuments({ status: "rejected" }),
      Enquiry.countDocuments({ status: "cancelled" }),
      LeadAssignment.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const assignmentsByStatus = Object.fromEntries(
      ASSIGNMENT_STATUSES.map((status) => [status, 0]),
    );

    for (const item of assignmentStats) {
      if (Object.hasOwn(assignmentsByStatus, item._id)) {
        assignmentsByStatus[item._id] = item.count;
      }
    }

    const totalAssignments = Object.values(assignmentsByStatus).reduce(
      (total, count) => total + count,
      0,
    );

    return res.status(200).json({
      success: true,
      message: "Lead dashboard statistics fetched successfully.",
      data: {
        totalLeads,
        enquiryStatus: {
          pending: pendingEnquiries,
          viewed: viewedEnquiries,
          accepted: acceptedEnquiries,
          rejected: rejectedEnquiries,
          cancelled: cancelledEnquiries,
        },
        totalAssignments,
        assignmentsByStatus,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// GET: List and filter customer enquiries for Admin Lead Management.
async function getAdminLeads(req, res, next) {
  try {
    const {
      status = "all",
      assignmentStatus,
      search,
      city,
      customerCity,
      customerDistrict,
      customerState,
      eventLocation,
      eventTypeId,
      fromDate,
      toDate,
      page = 1,
      limit = 10,
    } = req.query;

    // Validate string-based query parameters.
    const stringFilters = {
      assignmentStatus,
      search,
      city,
      customerCity,
      customerDistrict,
      customerState,
      eventLocation,
      eventTypeId,
      fromDate,
      toDate,
    };

    for (const [key, value] of Object.entries(stringFilters)) {
      if (value !== undefined && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `Invalid ${key} parameter.`,
        });
      }
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !["all", ...ENQUIRY_STATUSES].includes(status) ||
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

    if (
      assignmentStatus !== undefined &&
      !ASSIGNMENT_STATUSES.includes(assignmentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment status.",
      });
    }

    if (eventTypeId && !mongoose.isValidObjectId(eventTypeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event type ID.",
      });
    }

    // Build enquiry creation-date filter.
    const dateFilter = {};

    if (fromDate) {
      const parsedFromDate = new Date(fromDate);

      if (Number.isNaN(parsedFromDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid fromDate.",
        });
      }

      dateFilter.$gte = parsedFromDate;
    }

    if (toDate) {
      const parsedToDate = new Date(toDate);

      if (Number.isNaN(parsedToDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid toDate.",
        });
      }

      parsedToDate.setHours(23, 59, 59, 999);
      dateFilter.$lte = parsedToDate;
    }

    if (
      dateFilter.$gte &&
      dateFilter.$lte &&
      dateFilter.$gte > dateFilter.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "fromDate cannot be later than toDate.",
      });
    }

    const filter = {};

    if (status !== "all") {
      filter.status = status;
    }

    if (eventTypeId) {
      filter.eventTypeId = eventTypeId;
    }

    if (Object.keys(dateFilter).length > 0) {
      filter.createdAt = dateFilter;
    }

    // Backward compatibility:
    // city is retained as an alias for eventLocation.
    const locationFilter = eventLocation || city;

    if (isNonEmptyString(locationFilter)) {
      filter.eventLocation = createRegex(locationFilter);
    }

    // Customer registered-location filters.
    const customerFilter = {};

    if (isNonEmptyString(customerCity)) {
      customerFilter.city = createRegex(customerCity);
    }

    if (isNonEmptyString(customerDistrict)) {
      customerFilter.district = createRegex(customerDistrict);
    }

    if (isNonEmptyString(customerState)) {
      customerFilter.state = createRegex(customerState);
    }

    if (Object.keys(customerFilter).length > 0) {
      const matchingCustomers = await Customer.find(customerFilter)
        .select("_id")
        .lean();

      const customerIds = matchingCustomers.map(
        (customer) => customer._id,
      );

      filter.customerId = { $in: customerIds };
    }

    // Search enquiry snapshots, customer/vendor public IDs,
    // and customer/vendor details.
    if (isNonEmptyString(search)) {
      const searchValue = search.trim();
      const searchRegex = createRegex(searchValue);

      const [customers, vendors] = await Promise.all([
        Customer.find({
          publicCustomerId: searchRegex,
        })
          .select("_id")
          .lean(),

        Vendor.find({
          $or: [
            { businessName: searchRegex },
            { publicVendorId: searchRegex },
          ],
          deletedAt: null,
        })
          .select("_id")
          .lean(),
      ]);

      const searchConditions = [
        { customerNameSnapshot: searchRegex },
        { customerPhoneSnapshot: searchRegex },
        { email: searchRegex },
      ];

      if (mongoose.isValidObjectId(searchValue)) {
        searchConditions.push({ _id: searchValue });
      }

      const customerIds = customers.map((customer) => customer._id);
      const vendorIds = vendors.map((vendor) => vendor._id);

      if (customerIds.length > 0) {
        searchConditions.push({
          customerId: { $in: customerIds },
        });
      }

      if (vendorIds.length > 0) {
        searchConditions.push({
          vendorId: { $in: vendorIds },
        });
      }

      filter.$or = searchConditions;
    }

    // Filter enquiries having at least one assignment
    // with the requested individual vendor status.
    if (assignmentStatus) {
      const matchingAssignments = await LeadAssignment.find({
        status: assignmentStatus,
      })
        .select("enquiryId")
        .lean();

      const enquiryIds = [
        ...new Set(
          matchingAssignments.map((item) => String(item.enquiryId)),
        ),
      ];

      filter._id = { $in: enquiryIds };
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [leads, total] = await Promise.all([
      Enquiry.find(filter)
        .select("-__v")
        .populate({
          path: "customerId",
          select: "publicCustomerId city district state userId",
          populate: {
            path: "userId",
            select: "fullName phoneNumber email",
          },
        })
        .populate(
          "vendorId",
          "businessName publicVendorId location.city location.state",
        )
        .populate("eventTypeId", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      Enquiry.countDocuments(filter),
    ]);

    const leadIds = leads.map((lead) => lead._id);

    const assignments = leadIds.length
      ? await LeadAssignment.find({
          enquiryId: { $in: leadIds },
        })
          .select("-__v")
          .populate("vendorId", "businessName publicVendorId location.city")
          .populate("assignedBy", "fullName")
          .sort({ assignedAt: -1 })
          .lean()
      : [];

    const assignmentsByEnquiry = new Map();

    for (const assignment of assignments) {
      const key = String(assignment.enquiryId);

      if (!assignmentsByEnquiry.has(key)) {
        assignmentsByEnquiry.set(key, []);
      }

      assignmentsByEnquiry.get(key).push(assignment);
    }

    const data = leads.map((lead) => ({
      ...lead,
      assignments: assignmentsByEnquiry.get(String(lead._id)) || [],
    }));

    return res.status(200).json({
      success: true,
      count: data.length,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
      filters: {
        status,
        assignmentStatus: assignmentStatus || null,
        search: search || null,
        city: city || null,
        customerCity: customerCity || null,
        customerDistrict: customerDistrict || null,
        customerState: customerState || null,
        eventLocation: eventLocation || null,
        eventTypeId: eventTypeId || null,
        fromDate: fromDate || null,
        toDate: toDate || null,
      },
      data,
    });
  } catch (error) {
    return next(error);
  }
}

// GET: View one enquiry with its vendor assignment records.
async function getAdminLeadById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    const lead = await Enquiry.findById(id)
      .select("-__v")
      .populate({
        path: "customerId",
        select: "publicCustomerId city district state userId",
        populate: {
          path: "userId",
          select: "fullName phoneNumber email",
        },
      })
      .populate(
        "vendorId",
        "businessName publicVendorId location.city location.state",
      )
      .populate("eventTypeId", "name slug")
      .populate("requiredServices", "name")
      .lean();

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    const assignments = await LeadAssignment.find({
      enquiryId: lead._id,
    })
      .select("-__v")
      .populate("vendorId", "businessName publicVendorId location.city")
      .populate("assignedBy", "fullName")
      .sort({ assignedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        ...lead,
        assignments,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getLeadDashboardStats,
  getAdminLeads,
  getAdminLeadById,
};
