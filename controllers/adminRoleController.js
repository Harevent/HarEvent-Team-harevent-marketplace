
const mongoose = require("mongoose");
const User = require("../models/User");
const Admin = require("../models/Admin");

const ADMIN_DEPARTMENTS = [
  "vendor_manager",
  "customer_manager",
  "category_manager",
  "lead_manager",
  "subscription_manager",
  "payment_finance_manager",
  "advertisement_manager",
  "reports_analytics_manager",
];

async function assignAdminRole(req, res, next) {
  try {
    const { userId } = req.params;
    const { department } = req.body ?? {};

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin user ID.",
      });
    }

    if (!ADMIN_DEPARTMENTS.includes(department)) {
      return res.status(400).json({
        success: false,
        message: "A valid admin department is required.",
      });
    }

    const targetUser = await User.findOne({
      _id: userId,
      role: "admin",
    });

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found.",
      });
    }

    const updatedAdmin = await Admin.findOneAndUpdate(
      {
        userId: targetUser._id,
        adminType: "admin",
        department: null,
      },
      {
        $set: {
          department,
          provisionedBy: req.user.userId,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedAdmin) {
      return res.status(409).json({
        success: false,
        message:
          "This account cannot be assigned the requested department. It may already have a department or be a Super Admin.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Admin department assigned successfully.",
      data: {
        userId: updatedAdmin.userId,
        adminType: updatedAdmin.adminType,
        department: updatedAdmin.department,
        permissions: updatedAdmin.permissions,
        provisionedBy: updatedAdmin.provisionedBy,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { assignAdminRole };
