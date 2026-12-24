const mongoose = require("mongoose");
const User = require("../models/User");
const Admin = require("../models/Admin");

async function assignAdminRole(req, res, next) {
  try {
    const { userId } = req.params;
    const { adminType } = req.body ?? {};

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin user ID.",
      });
    }

    if (adminType !== "customer_manager") {
      return res.status(400).json({
        success: false,
        message: "Only the customer_manager role can be assigned through this endpoint.",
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

    // Only an existing standard admin can be assigned a department role.
    // This filter prevents overwriting a Super Admin or another department role.
    const updatedAdmin = await Admin.findOneAndUpdate(
      {
        userId: targetUser._id,
        adminType: "admin",
      },
      {
        $set: {
          adminType: "customer_manager",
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
        message: "This account cannot be assigned the requested role. It may already have a different admin role.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer Manager role assigned successfully.",
      data: {
        userId: updatedAdmin.userId,
        adminType: updatedAdmin.adminType,
        provisionedBy: updatedAdmin.provisionedBy,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { assignAdminRole };