const jwt = require("jsonwebtoken");
const SuperAdmin = require("../models/SuperAdmin");

async function requireSuperAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      decoded.role !== "super_admin" ||
      decoded.type !== "super_admin" ||
      !decoded.sub
    ) {
      return res.status(403).json({
        success: false,
        message: "SuperAdmin access required.",
      });
    }

    const admin = await SuperAdmin.findOne({
      _id: decoded.sub,
      isActive: true,
      isVerified: true,
    }).select("_id name email role");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Admin account is unavailable.",
      });
    }

    req.user = {
      userId: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: "super_admin",
    };

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired admin session.",
      });
    }

    next(error);
  }
}

module.exports = { requireSuperAdmin };
