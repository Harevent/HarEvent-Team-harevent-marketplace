function requireSuperAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  if (
    req.user.role !== "admin" ||
    req.user.adminType !== "super_admin"
  ) {
    return res.status(403).json({
      success: false,
      message: "Only a Super Admin can manage admin roles.",
    });
  }

  return next();
}

module.exports = { requireSuperAdmin };