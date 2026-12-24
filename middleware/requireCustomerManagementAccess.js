
function requireCustomerManagementAccess(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to access Customer Management.",
    });
  }

  const allowedAdminTypes = new Set([
    "customer_manager",
    "super_admin",
  ]);

  if (!allowedAdminTypes.has(req.user.adminType)) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to access Customer Management.",
    });
  }

  return next();
}

module.exports = { requireCustomerManagementAccess };
