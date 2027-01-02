const express = require("express");
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Booking = require("../models/Booking");
const Vendor = require("../models/Vendor");
const User = require("../models/User");
const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const { sendTemplate } = require("../services/emailService");

const router = express.Router();

// POST /api/reviews { bookingId, rating, comment }
router.post("/", verifyFirebaseToken, async (req, res) => {
  try {
    const { bookingId, rating, comment = "" } = req.body || {};
    const score = Number(rating);
    if (!mongoose.isValidObjectId(bookingId) || !(score >= 1 && score <= 5)) {
      return res.status(400).json({ success: false, message: "A valid bookingId and a rating from 1 to 5 are required." });
    }
    const fb = req.firebaseUser || {};
    const customer = await User.findOne({ $or: [{ firebaseUid: fb.uid }, ...(fb.email ? [{ email: fb.email.toLowerCase() }] : [])] });
    if (!customer) return res.status(404).json({ success: false, message: "Customer profile not found." });
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found." });
    const owns = String(booking.customerId || "") === String(customer._id) || (booking.customerEmail && booking.customerEmail.toLowerCase() === customer.email.toLowerCase());
    if (!owns) return res.status(403).json({ success: false, message: "You can only review your own bookings." });
    if (!booking.vendorId) return res.status(400).json({ success: false, message: "This booking has no vendor to review." });
    const review = await Review.create({ customer: customer._id, vendor: booking.vendorId, booking: booking._id, rating: score, comment: String(comment).trim() });
    const vendor = await Vendor.findById(booking.vendorId).populate("userId", "name email");
    const to = vendor?.contactEmail || vendor?.userId?.email;
    if (to) {
      sendTemplate(to, "reviewReceived", {
        vendorName: vendor.businessName || vendor.userId?.name || "Vendor",
        customerName: customer.name || booking.customerName || "A customer",
        rating: score,
        comment: review.comment,
      }).catch((e) => console.error("reviewReceived email failed:", e.message));
    }
    return res.status(201).json({ success: true, review });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "You have already reviewed this booking." });
    console.error("Create review failed:", error);
    return res.status(500).json({ success: false, message: "Failed to submit review." });
  }
});

// GET /api/reviews/vendor/:vendorId
router.get("/vendor/:vendorId", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.vendorId)) return res.status(400).json({ success: false, message: "Invalid vendor id." });
    const reviews = await Review.find({ vendor: req.params.vendorId }).populate("customer", "name").sort({ createdAt: -1 });
    const averageRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    return res.json({ success: true, count: reviews.length, averageRating, reviews });
  } catch (error) {
    console.error("List reviews failed:", error);
    return res.status(500).json({ success: false, message: "Failed to load reviews." });
  }
});

module.exports = router;
