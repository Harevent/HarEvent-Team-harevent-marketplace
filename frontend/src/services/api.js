import { auth } from "../firebase";
import { signInWithCustomToken, onAuthStateChanged } from "firebase/auth";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const clearAdminSession = () => {
  localStorage.removeItem("harevent_admin_auth");
  localStorage.removeItem("harevent_admin_token");
  localStorage.removeItem("harevent_admin_user");

  window.location.replace("/admin/login");
};

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not configured.");
}
const waitForFirebaseUser = () => {
  if (auth.currentUser) {
    return Promise.resolve(auth.currentUser);
  }

  return new Promise((resolve, reject) => {
    let unsubscribe = () => {};

    unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();
        resolve(user);
      },
      (error) => {
        unsubscribe();
        reject(error);
      },
    );
  });
};
/**
 * Make a public request to HarEvent backend.
 * Used before the user has authenticated with Firebase.
 */
export const publicApiRequest = async (endpoint, options = {}) => {
  const response = await fetch(
    `${API_BASE_URL.replace(/\/$/, "")}${endpoint}`,
    {
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...options.headers,
      },
    },
  );

  const contentType = response.headers.get("content-type");
  const result = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof result === "object"
        ? result.message || result.error || "Request failed."
        : result || "Request failed.";

    const error = new Error(message);
    error.status = response.status;
    error.data = result;

    throw error;
  }

  return result;
};

/**
 * Make an authenticated request using the Firebase ID token.
 * Used exclusively by Admin Dashboard APIs.
 */


export const adminApiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("harevent_admin_token");

  if (!token || token === "undefined") {
    throw new Error("Admin authentication required. Please log in again.");
  }

  const response = await fetch(
    `${API_BASE_URL.replace(/\/$/, "")}${endpoint}`,
    {
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...options.headers,
        Authorization: `Bearer ${token}`,
      },
    },
  );

  const contentType = response.headers.get("content-type");
  const result = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

 if (!response.ok) {
  if (response.status === 401) {
    clearAdminSession();
    throw new Error("Admin session expired. Please log in again.");
  }

  const message =
    typeof result === "object"
      ? result.message || result.error || "Admin request failed."
      : result || "Admin request failed.";

    const error = new Error(message);
    error.status = response.status;
    error.data = result;

    throw error;
  }

  return result;
};


export const adminApiRequestBlob = async (endpoint) => {
  const token = localStorage.getItem("harevent_admin_token");

  if (!token || token === "undefined") {
    clearAdminSession();
    throw new Error("Admin session expired. Please log in again.");
  }

  const response = await fetch(
    `${API_BASE_URL.replace(/\/$/, "")}${endpoint}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    let message = "Failed to load document.";

    try {
      const error = await response.json();
      message = error.message || message;
    } catch {
      // Keep the default error message.
    }

    if (response.status === 401) {
      clearAdminSession();
      throw new Error("Admin session expired. Please log in again.");
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return response.blob();
};

/**
 * Fetch active primary vendor categories from MongoDB.
 * GET /api/categories
 */
export const getVendorCategories = async () => {
  return publicApiRequest("/categories", {
    method: "GET",
  });
};
/**
 * Get a public vendor's details by MongoDB Vendor ID.
 * GET /api/vendors/:id
 */
export const getPublicVendorById = async (vendorId) => {
  if (!vendorId) {
    throw new Error("Vendor ID is required.");
  }

  return apiRequest(`/vendors/${encodeURIComponent(vendorId)}`, {
    method: "GET",
  });
};
/**
 * Get approved public vendors.
 * GET /api/vendors
 */
export const getPublicVendors = async (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return publicApiRequest(`/vendors${query ? `?${query}` : ""}`, {
    method: "GET",
  });
};
/**
 * Fetch active subcategories for a selected primary category.
 * GET /api/categories/:id/services
 */
export const getVendorSubcategories = async (categoryId) => {
  if (!categoryId) {
    throw new Error("Category ID is required.");
  }

  return publicApiRequest(
    `/categories/${encodeURIComponent(categoryId)}/services`,
    {
      method: "GET",
    },
  );
};

/**
 * Make an authenticated request to HarEvent backend.
 * Firebase ID token is sent as a Bearer token.
 */
export const apiRequest = async (endpoint, options = {}) => {
  // Wait until Firebase restores the saved login session after refresh.
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Authentication required. Please sign in again.");
  }

  const token = await user.getIdToken();

  const response = await fetch(
    `${API_BASE_URL.replace(/\/$/, "")}${endpoint}`,
    {
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    },
  );

  const contentType = response.headers.get("content-type");
  const result = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof result === "object"
        ? result.message || result.error || "Request failed."
        : result || "Request failed.";

    const error = new Error(message);
    error.status = response.status;
    error.data = result;

    throw error;
  }

  return result;
};
export const getPublicVendorBrochures = async (publicVendorId) => {
  return publicApiRequest(
    `/vendors/public/${encodeURIComponent(publicVendorId)}/brochures`,
  );
};
/**
 * STEP 1: Validate email/phone, password and role.
 * Does not require Firebase authentication.
 *
 * Customers: email OR phone number.
 * Vendors: phone number.
 *
 * POST /api/auth/login
 */
export const loginWithPassword = async ({ identifier, password, role }) => {
  return publicApiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      identifier: identifier.trim(),
      password,
      role,
    }),
  });
};

/**
 * STEP 2: Verify the Firebase OTP-authenticated ID token.
 * Uses the temporary Firebase session.
 *
 * POST /api/auth/login/verify-otp
 */
export const verifyLoginOtpWithBackend = async ({ challengeId, idToken }) => {
  return publicApiRequest("/auth/login/verify-otp", {
    method: "POST",
    body: JSON.stringify({
      challengeId,
      idToken,
    }),
  });
};

/**
 * Reset the MongoDB password after Firebase phone OTP verification.
 *
 * POST /api/auth/reset-password
 */
export const resetPasswordOnBackend = async ({ newPassword }) => {
  return apiRequest("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({
      newPassword,
    }),
  });
};

/**
 * Request a password reset email.
 * POST /api/auth/forgot-password/email
 */
export const requestEmailPasswordReset = async ({ email }) => {
  return publicApiRequest("/auth/forgot-password/email", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
};

/**
 * Reset password using a custom email reset token.
 * POST /api/auth/reset-password/email
 */
export const resetEmailPasswordOnBackend = async ({ token, newPassword }) => {
  return publicApiRequest("/auth/reset-password/email", {
    method: "POST",
    body: JSON.stringify({
      token,
      newPassword,
    }),
  });
};

/**
 * Establish a Firebase session using a backend-issued custom token.
 */
export const signInWithBackendToken = async (customToken) => {
  if (!customToken) {
    throw new Error("Firebase authentication token is missing.");
  }

  const credential = await signInWithCustomToken(auth, customToken);
  return credential.user;
};

/**

/**
 * Register a Customer.
 *
 * Backend route:
 * POST /api/customers/register
 *
 * Required fields:
 * name, email, password, phoneNumber
 *
 * Firebase UID and verified phone identity are obtained
 * from the Firebase ID token by the backend.
 */
export async function registerCustomer({
  fullName,
  email,
  password,
  phoneNumber,
  city,
  cityCode,
  district,
  districtCode,
  state,
  stateCode,
}) {
  return apiRequest("/customers/register", {
    method: "POST",
    body: JSON.stringify({
      name: fullName,
      email,
      password,
      phoneNumber,
      city,
      cityCode,
      district,
      districtCode,
      state,
      stateCode,
    }),
  });
}

/**
 * Register a Vendor.
 *
 * Backend route:
 * POST /api/vendors/register
 *
 * IMPORTANT:
 * The existing backend vendor controller requires a complete
 * vendor profile. Do not call this with only businessName and
 * serviceCategory. Complete the required vendor profile first.
 */
export const registerVendor = async (vendorData) => {
  const requiredFields = [
    "fullName",
    "email",
    "businessName",
    "description",
    "categoryIds",
    "eventTypeIds",
    "contactPhone",
    "contactEmail",
    "location",
    "serviceAreas",
    "startingPrice",
  ];

  const missingFields = requiredFields.filter((field) => {
    const value = vendorData[field];

    return (
      value === undefined ||
      value === null ||
      value === "" ||
      (Array.isArray(value) && value.length === 0)
    );
  });

  if (missingFields.length > 0) {
    throw new Error(
      `Vendor profile is incomplete. Missing: ${missingFields.join(", ")}`,
    );
  }

  return apiRequest("/vendors/register", {
    method: "POST",
    body: JSON.stringify(vendorData),
  });
};

/**
 * Register a Vendor with basic signup details.
 *
 * Backend route:
 * POST /api/vendors/onboarding
 *
 * Used during initial vendor signup.
 * Full business profile will be completed later.
 */
export const registerVendorOnboarding = async ({
  fullName,
  businessName,
  city,
  cityCode,
  district,
  districtCode,
  state,
  stateCode,
  serviceCategory,
  primaryCategoryId,
  subcategoryIds,
  password,
}) => {
  return apiRequest("/vendors/onboarding", {
    method: "POST",
    body: JSON.stringify({
      fullName,
      businessName,
      city,
      cityCode,
      district,
      districtCode,
      state,
      stateCode,
      serviceCategory,
      primaryCategoryId,
      subcategoryIds,
      password,
    }),
  });
};
/**
 * Get current authenticated account.
 * Requires a backend GET /api/auth/me endpoint.
 */
export const getCurrentAccount = async () => {
  return apiRequest("/auth/me", {
    method: "GET",
  });
};

/**
 * Get the services available to the logged-in vendor
 * and the services they have already selected.
 *
 * GET /api/vendor/dashboard/services
 */
export const getMyVendorServices = async () => {
  return apiRequest("/vendor/dashboard/services", {
    method: "GET",
  });
};

/**
 * Save the logged-in vendor's selected services.
 *
 * PUT /api/vendor/dashboard/services
 */
export const updateMyVendorServices = async (
  serviceIds,
  customServices = [],
) => {
  return apiRequest("/vendor/dashboard/services", {
    method: "PUT",
    body: JSON.stringify({
      serviceIds,
      customServices,
    }),
  });
};

/**
 * Get all active VendorService records for an onboarding category.
 *
 * GET /api/vendors/onboarding/services/:categoryId
 */
export const getOnboardingServices = async (categoryId) => {
  if (!categoryId) {
    throw new Error("Category ID is required.");
  }

  return apiRequest(
    `/vendors/onboarding/services/${encodeURIComponent(categoryId)}`,
    {
      method: "GET",
    },
  );
};

/**
 * Save selected VendorService IDs during onboarding.
 *
 * PUT /api/vendors/me/onboarding/services
 */
export const updateOnboardingServices = async (serviceIds) => {
  return apiRequest("/vendors/me/onboarding/services", {
    method: "PUT",
    body: JSON.stringify({
      serviceIds,
    }),
  });
};

/**
 * Get the logged-in vendor's dashboard data.
 *
 * GET /api/vendor/dashboard
 */
export const getVendorDashboard = async () => {
  return apiRequest("/vendor/dashboard", {
    method: "GET",
  });
};

/**
 * Get subscription prices for the authenticated vendor's registered category.
 *
 * GET /api/vendor-subscriptions/my-pricing
 */
export const getMyVendorSubscriptionPricing = async () => {
  return apiRequest("/vendor/subscriptions/my-pricing", {
    method: "GET",
  });
};

// POST: Create a Razorpay subscription payment order.
export const createMyVendorSubscriptionOrder = async (payload) => {
  return apiRequest("/vendor/subscriptions/create-order", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

// POST: Verify Razorpay checkout payment.
export const verifyMyVendorSubscriptionPayment = async (payload) => {
  return apiRequest("/vendor/subscriptions/verify-payment", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

// GET: Fetch the logged-in vendor's actual active subscription.
export const getMyVendorSubscription = async () => {
  return apiRequest("/vendor/subscriptions/me", {
    method: "GET",
  });
};

/**
 * Save vendor onboarding details without submitting for verification.
 *
 * PUT /api/vendors/me/onboarding/draft
 */
export const saveVendorOnboardingDraft = async (draftData) => {
  return apiRequest("/vendors/me/onboarding/draft", {
    method: "PUT",
    body: JSON.stringify(draftData),
  });
};

/**
 * Submit vendor profile changes for admin approval.
 *
 * POST /api/vendor/profile-change
 */
export const submitVendorProfileChange = async (changes) => {
  return apiRequest("/vendors/profile-change", {
    method: "POST",
    body: JSON.stringify(changes),
  });
};

export const updateVendorResponseTime = async (typicalResponseTime) => {
  return apiRequest("/vendors/me/response-time", {
    method: "PATCH",
    body: JSON.stringify({ typicalResponseTime }),
  });
};

/**
 * Update approved vendor's public business details directly.
 * No admin approval required.
 *
 * PUT /api/vendors/me/public-details
 */
export const updateVendorPublicDetails = async (details) => {
  return apiRequest("/vendors/me/public-details", {
    method: "PUT",
    body: JSON.stringify(details),
  });
};

/**
 * Get the vendor's pending profile change request.
 *
 * GET /api/vendor/profile-change
 */
export const getVendorProfileChangeStatus = async () => {
  return apiRequest("/vendors/profile-change", {
    method: "GET",
  });
};

export const uploadVendorProfilePhoto = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest("/vendors/me/profile-photo", {
    method: "POST",
    body: formData,
  });
};
export const deleteVendorProfilePhoto = async () => {
  return apiRequest("/vendors/me/profile-photo", {
    method: "DELETE",
  });
};

export const uploadVendorDocument = async (documentType, file) => {
  const allowedTypes = ["pan", "gst", "businessLicense"];

  if (!allowedTypes.includes(documentType)) {
    throw new Error("Invalid document type.");
  }

  const formData = new FormData();
  formData.append("file", file);

  return apiRequest(`/vendors/me/documents/${documentType}`, {
    method: "POST",
    body: formData,
  });
};

export const getVendorDocumentView = async (documentType) => {
  const allowedTypes = ["pan", "gst", "businessLicense"];

  if (!allowedTypes.includes(documentType)) {
    throw new Error("Invalid document type.");
  }

  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Authentication required. Please sign in again.");
  }

  const token = await user.getIdToken();

  const response = await fetch(
    `${API_BASE_URL.replace(/\/$/, "")}/vendors/me/documents/${documentType}/view`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    let message = "Unable to open document.";

    try {
      const result = await response.json();
      message = result.message || message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  const blob = await response.blob();

  if (blob.type !== "application/pdf") {
    throw new Error("The requested file is not a valid PDF.");
  }

  return URL.createObjectURL(blob);
};

export const deleteVendorDocument = async (documentType) => {
  const allowedTypes = ["pan", "gst", "businessLicense"];

  if (!allowedTypes.includes(documentType)) {
    throw new Error("Invalid document type.");
  }

  return apiRequest(`/vendors/me/documents/${documentType}`, {
    method: "DELETE",
  });
};

// Upload portfolio photo or video.
export const uploadVendorPortfolioMedia = async (
  file,
  replaceMediaId = null,
) => {
  const formData = new FormData();
  formData.append("file", file);

  if (replaceMediaId) {
    formData.append("replaceMediaId", replaceMediaId);
  }

  return apiRequest("/vendor/dashboard/me/portfolio", {
    method: "POST",
    body: formData,
  });
};

// Get vendor portfolio media.
export const getMyPortfolioMedia = async () => {
  return apiRequest("/vendor/dashboard/me/portfolio", {
    method: "GET",
  });
};

// Delete portfolio media.
export const deleteMyPortfolioMedia = async (mediaId) => {
  return apiRequest(
    `/vendor/dashboard/me/portfolio/${encodeURIComponent(mediaId)}`,
    {
      method: "DELETE",
    },
  );
};

// Upload vendor brochure PDF.
export const uploadVendorBrochure = async (file, title) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("title", title);

  return apiRequest("/vendor/dashboard/me/brochures", {
    method: "POST",
    body: formData,
  });
};

// Get vendor brochures.
export const getMyBrochures = async () => {
  return apiRequest("/vendor/dashboard/me/brochures", {
    method: "GET",
  });
};

// Delete vendor brochure.
export const deleteMyBrochure = async (brochureId) => {
  return apiRequest(
    `/vendor/dashboard/me/brochures/${encodeURIComponent(brochureId)}`,
    {
      method: "DELETE",
    },
  );
};

// Open a brochure PDF securely in the browser.
export const getMyBrochurePdf = async (brochureId) => {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Authentication required. Please sign in again.");
  }

  const token = await user.getIdToken();

  const response = await fetch(
    `${API_BASE_URL.replace(/\/$/, "")}/vendor/dashboard/me/brochures/${encodeURIComponent(brochureId)}/view`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    let message = "Unable to open brochure PDF.";

    try {
      const errorData = await response.json();
      message = errorData.message || errorData.error || message;
    } catch {
      const errorText = await response.text().catch(() => "");
      if (errorText) message = errorText;
    }

    throw new Error(`PDF Error (${response.status}): ${message}`);
  }

  const blob = await response.blob();

  if (blob.size === 0) {
    throw new Error("The brochure PDF is empty.");
  }

  return URL.createObjectURL(blob);
};

export const submitVendorOnboarding = async () => {
  return apiRequest("/vendors/me/onboarding/submit", {
    method: "POST",
  });
};

// GET: Fetch packages belonging to the logged-in vendor.
export const getMyVendorPackages = async () => {
  return apiRequest("/vendor/dashboard/packages", {
    method: "GET",
  });
};

// POST: Create a vendor package.
export const createMyVendorPackage = async (packageData) => {
  return apiRequest("/vendor/dashboard/packages", {
    method: "POST",
    body: JSON.stringify(packageData),
  });
};

// PUT: Update a vendor package.
export const updateMyVendorPackage = async (packageId, packageData) => {
  return apiRequest(
    `/vendor/dashboard/packages/${encodeURIComponent(packageId)}`,
    {
      method: "PUT",
      body: JSON.stringify(packageData),
    },
  );
};

// DELETE: Delete a vendor package.
export const deleteMyVendorPackage = async (packageId) => {
  return apiRequest(
    `/vendor/dashboard/packages/${encodeURIComponent(packageId)}`,
    {
      method: "DELETE",
    },
  );
};

// PATCH: Publish or unpublish a vendor package.
export const updateMyVendorPackagePublish = async (packageId, published) => {
  return apiRequest(
    `/vendor/dashboard/packages/${encodeURIComponent(packageId)}/publish`,
    {
      method: "PATCH",
      body: JSON.stringify({ published }),
    },
  );
};

/**
 * Get enquiries received by the logged-in vendor.
 * GET /api/vendor/enquiries
 */
export const getMyVendorEnquiries = async () => {
  return apiRequest("/vendor/enquiries", {
    method: "GET",
  });
};

/**
 * Get a specific enquiry received by the logged-in vendor.
 * GET /api/vendor/enquiries/:id
 */
export const getMyVendorEnquiryById = async (enquiryId) => {
  if (!enquiryId) {
    throw new Error("Enquiry ID is required.");
  }

  return apiRequest(`/vendor/enquiries/${encodeURIComponent(enquiryId)}`, {
    method: "GET",
  });
};

/**
 * Update enquiry status and vendor response.
 * PATCH /api/vendor/enquiries/:id/status
 */
export const updateMyVendorEnquiry = async (
  enquiryId,
  { status, vendorResponse },
) => {
  if (!enquiryId) {
    throw new Error("Enquiry ID is required.");
  }

  return apiRequest(
    `/vendor/enquiries/${encodeURIComponent(enquiryId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({
        status,
        vendorResponse,
      }),
    },
  );
};

export const createEnquiry = async (enquiryData) =>
  apiRequest("/enquiries", {
    method: "POST",
    body: JSON.stringify(enquiryData),
  });

// GET logged-in vendor's enquiries
export const getVendorEnquiries = async () => {
  return apiRequest("/vendor/enquiries", {
    method: "GET",
  });
};

// Update enquiry status and vendor response
export const updateVendorEnquiryStatus = async (
  enquiryId,
  { status, vendorResponse } = {},
) => {
  return apiRequest(
    `/vendor/enquiries/${encodeURIComponent(enquiryId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status, vendorResponse }),
    },
  );
};

/**
 * Record a customer viewing a vendor's public profile.
 * POST /api/profile-views/:vendorId
 */
export const recordVendorProfileView = async (vendorId) => {
  if (!vendorId) {
    throw new Error("Vendor ID is required.");
  }

  return apiRequest(`/profile-views/${encodeURIComponent(vendorId)}`, {
    method: "POST",
  });
};

/**
 * Get profile views and pending new customers for the logged-in vendor.
 * GET /api/vendor/profile-views
 */
export const getMyVendorProfileViews = async () => {
  return apiRequest("/vendor/profile-views", {
    method: "GET",
  });
};

/**
 * Mark pending profile views as counted.
 * POST /api/vendor/profile-views/acknowledge
 */
export const acknowledgeMyVendorProfileViews = async (viewIds) => {
  return apiRequest("/vendor/profile-views/acknowledge", {
    method: "POST",
    body: JSON.stringify({ viewIds }),
  });
};

/**
 * Get the logged-in vendor's manually blocked dates.
 * GET /api/vendor/bookings
 */
export const getMyVendorBlockedDates = async () => {
  return apiRequest("/vendor/bookings", {
    method: "GET",
  });
};

/**
 * Manually block or book a full calendar date.
 * POST /api/vendor/bookings
 */
export const createMyVendorBlockedDate = async (
  bookedDate,
  status = "blocked",
  reason = "",
) => {
  if (!bookedDate) {
    throw new Error("Please select a date.");
  }

  if (!["blocked", "booked"].includes(status)) {
    throw new Error("Invalid calendar status.");
  }

  return apiRequest("/vendor/bookings", {
    method: "POST",
    body: JSON.stringify({
      bookedDate,
      status,
      reason,
    }),
  });
};

/**
 * Remove a manually blocked or booked date.
 * DELETE /api/vendor/bookings/:id
 */
export const deleteMyVendorBlockedDate = async (bookingId) => {
  if (!bookingId) {
    throw new Error("Manual booking ID is required.");
  }

  return apiRequest(`/vendor/bookings/${encodeURIComponent(bookingId)}`, {
    method: "DELETE",
  });
};

/**
 * Get the vendor's calendar availability.
 * Returns manually blocked dates, manual bookings,
 * and accepted Harevent bookings.
 */
export const getMyVendorCalendarAvailability = async () => {
  return apiRequest("/vendor/bookings/calendar", {
    method: "GET",
  });
};

/**
 * Get public vendor calendar availability.
 * GET /api/vendor/bookings/public/:vendorId/calendar
 */
export const getPublicVendorCalendarAvailability = async (vendorId) => {
  if (!vendorId) {
    throw new Error("Vendor ID is required.");
  }

  return publicApiRequest(
    `/vendor/bookings/public/${encodeURIComponent(vendorId)}/calendar`,
    {
      method: "GET",
    },
  );
};
