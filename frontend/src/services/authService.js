import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  reload,
  linkWithCredential,
  reauthenticateWithCredential,
  PhoneAuthProvider,
  RecaptchaVerifier,
  signInWithCustomToken,
  signInWithPhoneNumber,
  sendSignInLinkToEmail,
  signInWithEmailLink,
} from "firebase/auth";

import { auth } from "../firebase";

// Keep track of the active reCAPTCHA instance.
let recaptchaVerifier = null;
let recaptchaContainerId = "firebase-recaptcha-container";

/**
 * CUSTOMER / VENDOR SIGNUP
 * Create Firebase account using email and password.
 */
export const registerWithEmail = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const result = await createUserWithEmailAndPassword(
    auth,
    normalizedEmail,
    password,
  );

  await sendEmailVerification(result.user);
  return result.user;
  } catch (error) {
    if (error.code !== "auth/email-already-in-use") throw error;
    const existing = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    return existing.user;
  }
  };

/** Email OTP fallback (purpose: verify-email) when Firebase phone OTP billing is not enabled. */
const emailOtpApiBase = () => (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || "http://localhost:5000/api").replace(/\/$/, "");
export const isPhoneOtpBillingError = (error) => {
const text = `${error?.code || ""} ${error?.message || error || ""}`.toLowerCase();
return text.includes("billing-not-enabled") || text.includes("billing_not_enabled") || text.includes("billing not enabled");
};
const emailOtpRequest = async (path, payload) => {
const response = await fetch(`${emailOtpApiBase()}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
const data = await response.json().catch(() => ({}));
if (!response.ok) throw new Error(data.message || "Email OTP request failed. Please try again.");
return data;
};
export const sendEmailOtp = ({ email, purpose = "verify-email" }) => emailOtpRequest("/auth/email/send-otp", { email: email.trim().toLowerCase(), purpose });
export const verifyEmailOtp = ({ email, otp, purpose = "verify-email" }) => emailOtpRequest("/auth/email/verify-otp", { email: email.trim().toLowerCase(), otp, purpose });

  
/**
 * Create invisible reCAPTCHA verifier.
 * The container is created dynamically.
 */
export const getPhoneRecaptchaVerifier = async () => {
  if (typeof document === "undefined") {
    throw new Error("reCAPTCHA requires a browser environment.");
  }

  let container = document.getElementById(recaptchaContainerId);

  if (!container) {
    container = document.createElement("div");
    container.id = recaptchaContainerId;
    document.body.appendChild(container);
  }

  if (recaptchaVerifier) {
    return recaptchaVerifier;
  }

  recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
    size: "invisible",
    callback: () => {},
    "expired-callback": () => {
      clearPhoneRecaptcha();
    },
  });

  await recaptchaVerifier.render();

  return recaptchaVerifier;
};

/**
 * SIGNUP PHONE OTP
 * Send OTP to the supplied phone number.
 * Use Firebase test phone numbers during development.
 */
export const sendSignupPhoneOtp = async ({ phoneNumber }) => {
  if (!auth.currentUser) {
    throw new Error("Create your email account before verifying your phone.");
  }

  const verifier = await getPhoneRecaptchaVerifier();
  const provider = new PhoneAuthProvider(auth);

  try {
    const verificationId = await provider.verifyPhoneNumber(
      phoneNumber.trim(),
      verifier,
    );

    return verificationId;
  } catch (error) {
    clearPhoneRecaptcha();
    throw error;
  }
};

/**
 * Verify phone OTP and link the phone number
 * to the existing email/password Firebase account.
 */
export const verifyAndLinkPhoneOtp = async ({
  verificationId,
  otp,
  phoneNumber,
}) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Your signup session has expired. Please sign up again.");
  }

  try {
    const credential = PhoneAuthProvider.credential(verificationId, otp.trim());

    const result = await linkWithCredential(user, credential);

    return result.user;
  } catch (error) {
    // Handle retries when this same phone is already linked.
    if (error.code === "auth/provider-already-linked") {
      await reload(user);

      const currentPhone = auth.currentUser?.phoneNumber;
      const requestedPhone = phoneNumber?.trim();

      if (currentPhone && currentPhone === requestedPhone) {
        return auth.currentUser;
      }
    }

    throw error;
  } finally {
    clearPhoneRecaptcha();
  }
};

/**
 * Check whether the current user's email is verified.
 */
export const checkEmailVerification = async () => {
  const user = auth.currentUser;

  if (!user) {
    return false;
  }

  await reload(user);

  return auth.currentUser?.emailVerified ?? false;
};

/**
 * Resend email verification link.
 */
export const resendEmailVerification = async () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("No active signup session.");
  }

  if (user.emailVerified) {
    return true;
  }

  await sendEmailVerification(user);

  return true;
};

/**
 * LOGIN WITH EMAIL AND PASSWORD.
 */
export const loginWithEmail = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await signInWithEmailAndPassword(
    auth,
    normalizedEmail,
    password,
  );

  return result.user;
};

/**
 * Get Firebase ID token for backend authentication.
 */
export const getFirebaseIdToken = async () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("You are not authenticated.");
  }

  return user.getIdToken(true);
};

/**
 * Clear reCAPTCHA instance and remove its container.
 */
export const clearPhoneRecaptcha = () => {
  if (recaptchaVerifier) {
    recaptchaVerifier.clear();
    recaptchaVerifier = null;
  }

  if (typeof document !== "undefined") {
    const container = document.getElementById(recaptchaContainerId);

    if (container) {
      container.remove();
    }
  }
};

/**
 * LOGOUT.
 */
export const logoutUser = async () => {
  clearPhoneRecaptcha();
  await signOut(auth);
};

/**
 * Sign in using the temporary Firebase custom token
 * returned by the backend after password validation.
 */
export const signInWithLoginCustomToken = async (customToken) => {
  if (!customToken) {
    throw new Error("Firebase authentication token is missing.");
  }

  const result = await signInWithCustomToken(auth, customToken);

  return result.user;
};

/**
 * Send Firebase SMS OTP to the phone number linked
 * to the currently authenticated Firebase account.
 */
export const sendLoginPhoneOtp = async () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Your login session has expired. Please sign in again.");
  }

  if (!user.phoneNumber) {
    throw new Error("No phone number is linked to this Firebase account.");
  }

  const verifier = await getPhoneRecaptchaVerifier();
  const provider = new PhoneAuthProvider(auth);

  try {
    const verificationId = await provider.verifyPhoneNumber(
      user.phoneNumber,
      verifier,
    );

    return {
      verificationId,
      phoneNumber: user.phoneNumber,
    };
  } catch (error) {
    clearPhoneRecaptcha();
    throw error;
  }
};

/**
 * Verify SMS OTP by reauthenticating the current Firebase account.
 * Returns the Firebase ID token for backend verification.
 */
export const verifyLoginPhoneOtp = async ({ verificationId, otp }) => {
  try {
    // Wait until Firebase finishes restoring the authentication session.
    await auth.authStateReady();

    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Your login session has expired. Please log in again.");
    }

    const credential = PhoneAuthProvider.credential(verificationId, otp.trim());

    const result = await reauthenticateWithCredential(currentUser, credential);

    const idToken = await result.user.getIdToken(true);

    return {
      idToken,
      phoneNumber: result.user.phoneNumber,
    };
  } catch (error) {
    console.error("Login OTP verification failed:", error.code);

    if (error.code === "auth/invalid-verification-code") {
      throw new Error("The OTP you entered is incorrect. Please try again.");
    }

    if (
      error.code === "auth/code-expired" ||
      error.code === "auth/session-expired"
    ) {
      throw new Error("Your OTP has expired. Please request a new one.");
    }

    throw error;
  }
};

// Store the temporary Firebase phone verification session.
let passwordResetConfirmation = null;

/**
 * Send an OTP for password recovery.
 * Phone number must be in E.164 format, e.g. +919876543210.
 */
export const sendPasswordResetPhoneOtp = async ({ phoneNumber }) => {
  const normalizedPhone = phoneNumber.trim();

  if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
    throw new Error("Please provide a valid phone number with country code.");
  }

  const verifier = await getPhoneRecaptchaVerifier();

  try {
    passwordResetConfirmation = await signInWithPhoneNumber(
      auth,
      normalizedPhone,
      verifier,
    );

    return true;
  } catch (error) {
    passwordResetConfirmation = null;
    clearPhoneRecaptcha();
    throw error;
  }
};

/**
 * Verify the password recovery OTP.
 * Returns the Firebase user after successful phone authentication.
 */
export const verifyPasswordResetPhoneOtp = async ({ otp }) => {
  if (!passwordResetConfirmation) {
    throw new Error("Please request a new OTP first.");
  }

  try {
    const result = await passwordResetConfirmation.confirm(otp.trim());

    passwordResetConfirmation = null;
    clearPhoneRecaptcha();

    return result.user;
  } catch (error) {
    if (
      error.code === "auth/invalid-verification-code" ||
      error.code === "auth/code-expired"
    ) {
      throw new Error("Invalid or expired OTP. Please request a new one.");
    }

    throw error;
  }
};
