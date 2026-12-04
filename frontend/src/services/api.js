import { auth } from "../firebase";
import { signInWithCustomToken } from "firebase/auth";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not configured.");
}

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
        "Content-Type": "application/json",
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
 * Make an authenticated request to HarEvent backend.
 * Firebase ID token is sent as a Bearer token.
 */
export const apiRequest = async (endpoint, options = {}) => {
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
        "Content-Type": "application/json",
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
}) {
  return apiRequest("/customers/register", {
    method: "POST",
    body: JSON.stringify({
      name: fullName,
      email,
      password,
      phoneNumber,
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
  serviceCategory,
  password,
}) => {
  return apiRequest("/vendors/onboarding", {
    method: "POST",
    body: JSON.stringify({
      fullName,
      businessName,
      city,
      serviceCategory,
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
