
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

  if (
    req.user.adminType !== "super_admin" &&
    !(
      req.user.adminType === "admin" &&
      req.user.department === "customer_manager"
    )
  ) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to access Customer Management.",
    });
  }

  return next();
}

module.exports = { requireCustomerManagementAccess };
