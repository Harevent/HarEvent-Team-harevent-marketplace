
function requireAdminDepartment(...allowedDepartments) {
  if (
    allowedDepartments.length === 0 ||
    allowedDepartments.some(
      (department) =>
        typeof department !== "string" || !department.trim(),
    )
  ) {
    throw new TypeError(
      "requireAdminDepartment requires one or more valid departments.",
    );
  }

  const departments = new Set(allowedDepartments);

  return function adminDepartmentAuthorization(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this Admin Panel module.",
      });
    }

    // Super Admin has access to every Admin Panel department.
    if (req.user.adminType === "super_admin") {
      return next();
    }

    if (
      req.user.adminType !== "admin" ||
      !departments.has(req.user.department)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this Admin Panel module.",
      });
    }

    return next();
  };
}

module.exports = { requireAdminDepartment };
