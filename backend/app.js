const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const env = require("./config/env");

const authRoutes = require("./routes/auth");
const vendorRoutes = require("./routes/vendors");
const categoryRoutes = require("./routes/categories");
const customerRoutes = require("./routes/customers");
const eventTypeRoutes = require("./routes/eventTypes");
const serviceRoutes = require("./routes/serviceRoutes");
const enquiryRoutes = require("./routes/enquiries");
const vendorEnquiryRoutes = require("./routes/vendorEnquiries");
const vendorDashboardRoutes = require("./routes/vendorDashboard");
const vendorProfileChangeRoutes = require("./routes/vendorProfileChange");
const profileViewRoutes = require("./routes/profileViewRoutes");
const vendorProfileViewsRoutes = require("./routes/vendorProfileViews");
const vendorBookingRoutes = require("./routes/vendorBookings");
const vendorSubscriptionRoutes = require("./routes/vendorSubscriptions");

// Admin routes
const adminVendorRoutes = require("./routes/adminVendors");
const subscriptionPlanRoutes = require("./routes/subscriptionPlans");
const adminSubscriptionRoutes = require("./routes/adminSubscriptions");
const adminCustomerRoutes = require("./routes/adminCustomers");
const adminLeadRoutes = require("./routes/adminLeads");
const reviewRoutes = require("./routes/reviews");
const adminOfferRoutes = require("./routes/adminOffers");

const app = express();
// Razorpay webhook routes
const razorpayWebhookRoutes = require("./routes/razorpayWebhooks");

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      const allowedOrigins = [];

      if (env.NODE_ENV === "development") {
        allowedOrigins.push("http://localhost:5173");

        if (env.CLIENT_URL) {
          allowedOrigins.push(env.CLIENT_URL);
        }
      } else if (env.CLIENT_URL) {
        allowedOrigins.push(env.CLIENT_URL);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
  }),
);
// Razorpay webhook must receive the original raw request body.
// This MUST be registered before express.json().
app.use(
  "/api/webhooks/razorpay",
  express.raw({
    type: "application/json",
    limit: "1mb",
  }),
  razorpayWebhookRoutes
);

// Normal JSON middleware for all other APIs.
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
  });
});

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Harevent Backend API!",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/event-types", eventTypeRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/vendor-categories", categoryRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/enquiries", enquiryRoutes);

app.use("/api/vendor/dashboard", vendorDashboardRoutes);
app.use("/api/vendor/enquiries", vendorEnquiryRoutes);
app.use("/api/vendor/profile-views", vendorProfileViewsRoutes);
app.use("/api/profile-views", profileViewRoutes);
app.use("/api/vendor/profile-change", vendorProfileChangeRoutes);
app.use("/api/vendor/subscriptions", vendorSubscriptionRoutes);
app.use("/api/vendor/bookings", vendorBookingRoutes);

// Admin routes

app.use("/api/admin/vendors", adminVendorRoutes);
app.use("/api/admin/customers", adminCustomerRoutes);
app.use("/api/admin/subscriptions", adminSubscriptionRoutes);
app.use("/api/subscription-plans", subscriptionPlanRoutes);
app.use("/api/admin/leads", adminLeadRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin/offers", adminOfferRoutes);

// Handle unknown routes.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Centralized error handler.
function errorHandler(err, req, res, next) {
console.error("Unhandled error:", {
  name: err?.name,
  message: err?.message,
  status: err?.status,
  statusCode: err?.statusCode,
  code: err?.code,

  errors: err?.errors
    ? Object.fromEntries(
        Object.entries(err.errors).map(([key, value]) => [
          key,
          {
            message: value.message,
            path: value.path,
            kind: value.kind,
          },
        ])
      )
    : undefined,

  stack: err?.stack,
});

  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let message = "Internal server error";

  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON request body.";
  } else if (err.type === "entity.too.large") {
    status = 413;
    message = "Request body too large.";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = "Validation failed.";
  } else if (err.code === 11000) {
    status = 409;
    message = "Resource already exists.";
  } else {
    const errorStatus = err.status ?? err.statusCode;

    if (
      Number.isInteger(errorStatus) &&
      errorStatus >= 400 &&
      errorStatus <= 599
    ) {
      status = errorStatus;

      if (status < 500) {
        message = err.message || "Request failed.";
      }
    }
  }

  return res.status(status).json({
    success: false,
    message,
  });
}

app.use(errorHandler);

module.exports = app;
module.exports.errorHandler = errorHandler;
