const FIREBASE_ERROR_MESSAGES = {
  "auth/provider-already-linked":
    "Your phone number is already verified with this account. Please continue.",
  "auth/email-already-in-use":
    "This email address is already registered. Please log in.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/user-not-found": "No account was found with these details.",
  "auth/wrong-password": "Incorrect password. Please try again.",
  "auth/invalid-credential": "The email or password you entered is incorrect.",
  "auth/invalid-verification-code":
    "The OTP you entered is incorrect. Please try again.",
  "auth/code-expired": "Your OTP has expired. Please request a new one.",
  "auth/too-many-requests":
    "Too many attempts. Please wait a while and try again.",
  "auth/network-request-failed":
    "Network error. Please check your internet connection.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/user-disabled":
    "This account has been disabled. Please contact support.",
  "auth/operation-not-allowed":
    "This authentication method is currently unavailable.",
  "auth/requires-recent-login":
    "For security, please log in again before continuing.",
  "auth/credential-already-in-use":
    "This phone number or credential is already associated with another account.",
};

export const getFirebaseErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  const code = error?.code;

  if (code && FIREBASE_ERROR_MESSAGES[code]) {
    return FIREBASE_ERROR_MESSAGES[code];
  }

  // Preserve friendly custom errors thrown by authService.
  const message = error?.message;

  if (
    message === "The OTP you entered is incorrect. Please try again." ||
    message === "Your OTP has expired. Please request a new one." ||
    message === "Invalid or expired OTP. Please request a new one."
  ) {
    return message;
  }

  return fallback;
};
