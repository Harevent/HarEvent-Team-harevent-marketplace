
const express = require("express");

const {
  verifyFirebaseToken,
} = require("../middleware/firebaseAuth");

const {
  requireAuth,
} = require("../middleware/requireAuth");

const {
  requireRole,
} = require("../middleware/requireRole");

const {
  createEnquiry,
  getCustomerEnquiries,
  getEnquiryById,
  cancelEnquiry,
  confirmEnquiryBooking,
} = require("../controllers/enquiryController");

const router = express.Router();

// All enquiry routes require Firebase authentication
// and a registered application account.
router.use(verifyFirebaseToken, requireAuth);

// Customer creates an enquiry.
router.post(
  "/",
  requireRole("customer"),
  createEnquiry
);

// Customer views their own enquiries.
router.get(
  "/my",
  requireRole("customer"),
  getCustomerEnquiries
);

// Customer cancels their own pending enquiry.
router.patch(
  "/:id/cancel",
  requireRole("customer"),
  cancelEnquiry
);

// Customer confirms an accepted enquiry and quotation.
router.patch(
  "/:id/confirm",
  requireRole("customer"),
  confirmEnquiryBooking
);

// Customer or vendor views an enquiry
// only when they are associated with it.
router.get(
  "/:id",
  requireRole("customer", "vendor"),
  getEnquiryById
);

module.exports = router;
