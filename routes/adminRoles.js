const express = require("express");

const {
  verifyFirebaseToken,
} = require("../middleware/firebaseAuth");
const { requireAuth } = require("../middleware/requireAuth");
const {
  requireSuperAdmin,
} = require("../middleware/requireSuperAdmin");

const {
  assignAdminRole,
} = require("../controllers/adminRoleController");

const router = express.Router();

router.use(
  verifyFirebaseToken,
  requireAuth,
  requireSuperAdmin
);

// PATCH /api/admin/roles/:userId
router.patch("/:userId", assignAdminRole);

module.exports = router;