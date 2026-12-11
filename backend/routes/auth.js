const express = require("express");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const User = require("../models/User");
const VendorOnboarding = require("../models/VendorOnboarding");
const LoginChallenge = require("../models/LoginChallenge");
const { firebaseAuth } = require("../config/firebase");
const { verifyFirebaseToken } = require("../middleware/firebaseAuth");

const router = express.Router();

const E164_PHONE_PATTERN = /^\+[1-9]\d{1,14}$/;
const LOGIN_CHALLENGE_DURATION_MS = 5 * 60 * 1000;
const PASSWORD_RESET_AUTH_MAX_AGE_SECONDS = 10 * 60;

// GET CURRENT AUTHENTICATED ACCOUNT
// GET /api/auth/me
router.get("/me", verifyFirebaseToken, async (req, res, next) => {
  try {
    const { firebaseUid } = req.firebaseUser;

    const user = await User.findOne({ firebaseUid }).select(
      "_id fullName email phoneNumber role accountStatus",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        isRegistered: false,
        message: "Harevent account not found. Please complete registration.",
      });
    }

    // Retrieve vendor onboarding status when applicable.
    const onboarding =
      user.role === "vendor"
        ? await VendorOnboarding.findOne({
            userId: user._id,
          }).select("status")
        : null;

    return res.status(200).json({
      success: true,
      isRegistered: true,
      user: {
        userId: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        accountStatus: user.accountStatus,
        onboardingStatus: onboarding?.status || null,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// Existing registration verification endpoint — preserved.
router.post("/verify", verifyFirebaseToken, async (req, res, next) => {
  try {
    const { firebaseUid } = req.firebaseUser;

    const user = await User.findOne({ firebaseUid }).select(
      "_id role accountStatus",
    );

    if (!user) {
      return res.status(200).json({
        isRegistered: false,
        requiresRegistration: true,
      });
    }

    const onboarding =
      user.role === "vendor"
        ? await VendorOnboarding.findOne({
            userId: user._id,
          }).select("status")
        : null;

    return res.status(200).json({
      isRegistered: true,
      requiresRegistration: false,
      user: {
        userId: user._id,
        role: user.role,
        accountStatus: user.accountStatus,
        onboardingStatus: onboarding?.status || null,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// RESET PASSWORD: UPDATE MONGODB PASSWORD HASH ONLY.
router.post("/reset-password", verifyFirebaseToken, async (req, res, next) => {
  try {
    const { newPassword } = req.body;

    // Validate the new password.
    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters.",
      });
    }

    // Get verified Firebase identity from middleware.
    const { firebaseUid, phoneNumber, authTime } = req.firebaseUser;

    // Require a recent Firebase phone authentication.
    const currentTime = Math.floor(Date.now() / 1000);

    if (
      !Number.isFinite(authTime) ||
      authTime > currentTime ||
      currentTime - authTime > PASSWORD_RESET_AUTH_MAX_AGE_SECONDS
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Your verification session has expired. Please verify your phone again.",
      });
    }

    // Match the authenticated Firebase account using its verified identity.
    const identityConditions = [];

    if (phoneNumber) {
      identityConditions.push({ phoneNumber });
    }

    if (req.firebaseUser.emailVerified && req.firebaseUser.email) {
      identityConditions.push({
        email: req.firebaseUser.email.toLowerCase(),
      });
    }

    if (identityConditions.length === 0) {
      return res.status(401).json({
        success: false,
        message: "No verified phone or email identity was found.",
      });
    }

    const user = await User.findOne({
      firebaseUid,
      role: { $in: ["customer", "vendor"] },
      $or: identityConditions,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No matching Harevent account was found.",
      });
    }

    // Hash the new password using the same algorithm as registration.
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Update MongoDB only. Firebase password is not changed.
    user.passwordHash = passwordHash;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Your password has been updated successfully.",
    });
  } catch (error) {
    return next(error);
  }
});

// VALIDATE EMAIL/PHONE + PASSWORD AND CREATE PENDING FIREBASE SESSION.
router.post("/login", async (req, res, next) => {
  try {
    const { identifier, phoneNumber, password, role } = req.body;

    // Backward compatibility: older clients may still send phoneNumber.
    const loginIdentifier = String(identifier ?? phoneNumber ?? "").trim();

    // Validate required fields.
    if (
      !loginIdentifier ||
      typeof password !== "string" ||
      !password.length ||
      password.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email/phone number and password.",
      });
    }

    if (!["customer", "vendor"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid account type.",
      });
    }

    let userQuery;
    let loginType;

    const isEmail = loginIdentifier.includes("@");

    if (isEmail) {
      // Both customers and vendors can log in using email.
      const normalizedEmail = loginIdentifier.toLowerCase();

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (normalizedEmail.length > 254 || !emailPattern.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address.",
        });
      }

      userQuery = {
        email: normalizedEmail,
        role,
      };

      loginType = "email";
    } else {
      // Both customers and vendors can log in using phone.
      if (!E164_PHONE_PATTERN.test(loginIdentifier)) {
        return res.status(400).json({
          success: false,
          message:
            role === "vendor"
              ? "Please enter a valid vendor phone number with country code (e.g. +91XXXXXXXXXX)."
              : "Please enter a valid phone number with country code (e.g. +91XXXXXXXXXX).",
        });
      }

      userQuery = {
        phoneNumber: loginIdentifier,
        role,
      };

      loginType = "phone";
    }

    const user = await User.findOne(userQuery).select("+passwordHash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: `No ${role} account is registered with this ${
          loginType === "email" ? "email address" : "phone number"
        }.`,
      });
    }

    // Check password.
    if (!user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: "Password authentication is not configured for this account.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password. Please try again.",
      });
    }

    if (user.accountStatus !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active. Please contact support.",
      });
    }

    // Always verify the phone linked to the Firebase account.
    // This is important when the customer logged in using email.
    const verifiedPhoneNumber = user.phoneNumber;
    const firebaseUser = await firebaseAuth.getUser(user.firebaseUid);

    if (
      firebaseUser.disabled ||
      firebaseUser.phoneNumber !== verifiedPhoneNumber
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Your phone authentication is not configured correctly. Please contact support.",
      });
    }

    const challenge = await LoginChallenge.create({
      userId: user._id,
      firebaseUid: user.firebaseUid,
      phoneNumber: verifiedPhoneNumber,
      role: user.role,
      expiresAt: new Date(Date.now() + LOGIN_CHALLENGE_DURATION_MS),
    });

    try {
      // Temporary token is bound to this exact login challenge.
      const customToken = await firebaseAuth.createCustomToken(
        user.firebaseUid,
        {
          loginChallengeId: challenge._id.toString(),
        },
      );

      return res.status(200).json({
        success: true,
        message: "Password verified. Continue with phone verification.",
        challengeId: challenge._id.toString(),
        phoneNumber: verifiedPhoneNumber,
        customToken,
        expiresAt: challenge.expiresAt,
      });
    } catch (tokenError) {
      await LoginChallenge.deleteOne({ _id: challenge._id });
      throw tokenError;
    }
  } catch (error) {
    return next(error);
  }
});

// VERIFY OTP ID TOKEN AND ISSUE A CLEAN SESSION TOKEN.
router.post("/login/verify-otp", async (req, res, next) => {
  try {
    const { challengeId, idToken } = req.body;

    if (
      typeof challengeId !== "string" ||
      !mongoose.isValidObjectId(challengeId) ||
      typeof idToken !== "string" ||
      !idToken.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid login verification request.",
      });
    }

    const challenge = await LoginChallenge.findById(challengeId);

    if (
      !challenge ||
      challenge.consumedAt ||
      challenge.expiresAt <= new Date()
    ) {
      return res.status(401).json({
        success: false,
        message: "Your login challenge has expired. Please sign in again.",
      });
    }

    const decodedToken = await firebaseAuth.verifyIdToken(idToken.trim(), true);

    // Verify that the Firebase-authenticated user matches the pending challenge.
    if (
      decodedToken.uid !== challenge.firebaseUid ||
      decodedToken.phone_number !== challenge.phoneNumber
    ) {
      return res.status(401).json({
        success: false,
        message: "Phone verification does not match this login request.",
      });
    }
    const firebaseUser = await firebaseAuth.getUser(decodedToken.uid);

    if (
      firebaseUser.disabled ||
      firebaseUser.phoneNumber !== challenge.phoneNumber
    ) {
      return res.status(401).json({
        success: false,
        message: "Firebase phone identity could not be verified.",
      });
    }

    const user = await User.findOne({
      _id: challenge.userId,
      firebaseUid: decodedToken.uid,
      phoneNumber: decodedToken.phone_number,
      role: challenge.role,
      accountStatus: "active",
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Your account could not be verified.",
      });
    }

    // Prepare a normal Firebase token without the pending challenge claim.
    const sessionCustomToken = await firebaseAuth.createCustomToken(
      user.firebaseUid,
    );

    // Atomically consume the challenge to prevent replay.
    // Get onboarding status before consuming the challenge.
    const onboarding =
      user.role === "vendor"
        ? await VendorOnboarding.findOne({
            userId: user._id,
          }).select("status")
        : null;

    // Atomically consume the challenge to prevent replay.
    const consumedChallenge = await LoginChallenge.findOneAndUpdate(
      {
        _id: challenge._id,
        userId: user._id,
        firebaseUid: decodedToken.uid,
        phoneNumber: decodedToken.phone_number,
        role: user.role,
        consumedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          consumedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
      },
    );

    if (!consumedChallenge) {
      return res.status(401).json({
        success: false,
        message: "This login challenge has already been used or has expired.",
      });
    }

    // Update login timestamp without turning a successful OTP into a failed login.
    User.updateOne(
      { _id: user._id },
      { $set: { lastLoginAt: new Date() } },
    ).catch((error) => {
      console.error("Unable to update lastLoginAt:", error);
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      sessionCustomToken,
      user: {
        userId: user._id.toString(),
        firebaseUid: user.firebaseUid,
        phoneNumber: user.phoneNumber,
        fullName: user.fullName,
        email: user.email || "",
        role: user.role,
        accountStatus: user.accountStatus,
        onboardingStatus: onboarding?.status || null,
      },
    });
  } catch (error) {
    if (
      [
        "auth/argument-error",
        "auth/invalid-id-token",
        "auth/id-token-expired",
        "auth/id-token-revoked",
        "auth/user-disabled",
      ].includes(error?.code)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired Firebase authentication.",
      });
    }

    return next(error);
  }
});

module.exports = router;
