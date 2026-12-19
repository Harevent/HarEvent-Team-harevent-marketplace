const { firebaseAuth } = require("../config/firebase");
const LoginChallenge = require("../models/LoginChallenge");

const AUTHENTICATION_ERROR_CODES = new Set([
  "auth/argument-error",
  "auth/invalid-id-token",
  "auth/id-token-expired",
  "auth/id-token-revoked",
  "auth/user-disabled",
]);

async function verifyFirebaseToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please provide a Firebase ID token.",
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Firebase ID token is missing.",
      });
    }

    const decodedToken = await firebaseAuth.verifyIdToken(token, true);

    if (!decodedToken.uid) {
      return res.status(401).json({
        success: false,
        message: "Invalid Firebase identity.",
      });
    }

    const hasVerifiedPhone =
      typeof decodedToken.phone_number === "string" &&
      decodedToken.phone_number.length > 0;

    const hasVerifiedEmail =
      decodedToken.email_verified === true &&
      typeof decodedToken.email === "string" &&
      decodedToken.email.length > 0;

    if (!hasVerifiedPhone && !hasVerifiedEmail) {
      return res.status(401).json({
        success: false,
        message:
          "Firebase token does not contain a verified phone or email identity.",
      });
    }

    // Temporary custom tokens must pass the OTP challenge check.
    if (decodedToken.loginChallengeId) {
      const challenge = await LoginChallenge.findOne({
        _id: decodedToken.loginChallengeId,
        firebaseUid: decodedToken.uid,
        consumedAt: { $ne: null },
        expiresAt: { $gt: new Date() },
      }).select("_id");

      if (!challenge) {
        return res.status(403).json({
          success: false,
          message: "Please complete phone verification before continuing.",
        });
      }
    }
    req.firebaseUser = {
      firebaseUid: decodedToken.uid,
      ...(decodedToken.phone_number
        ? { phoneNumber: decodedToken.phone_number }
        : {}),
      authTime: decodedToken.auth_time,
      ...(decodedToken.email
        ? { email: decodedToken.email.toLowerCase() }
        : {}),
      emailVerified: decodedToken.email_verified === true,
    };

    return next();
  } catch (error) {
    if (AUTHENTICATION_ERROR_CODES.has(error?.code)) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired Firebase ID token.",
      });
    }

    return next(error);
  }
}

module.exports = { verifyFirebaseToken };
