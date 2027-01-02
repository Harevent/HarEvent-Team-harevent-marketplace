const { sendTemplate } = require("../services/emailService");
const express = require("express");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const SuperAdmin = require("../models/SuperAdmin");

const User = require("../models/User");
const VendorOnboarding = require("../models/VendorOnboarding");
const LoginChallenge = require("../models/LoginChallenge");
const { firebaseAuth } = require("../config/firebase");
const { verifyFirebaseToken } = require("../middleware/firebaseAuth");
const crypto = require("crypto");
const PasswordResetToken = require("../models/PasswordResetToken");
const EmailOtp = require("../models/EmailOtp");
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

    // SUPERADMIN LOGIN - MongoDB authentication.
    if (role === "admin") {
      const email = loginIdentifier.toLowerCase();

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email) || email.length > 254) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid admin email address.",
        });
      }

      const superAdmin = await SuperAdmin.findOne({ email });

      if (!superAdmin) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
      }

      if (!superAdmin.isActive || !superAdmin.isVerified) {
        return res.status(403).json({
          success: false,
          message: "Your admin account is inactive or unverified.",
        });
      }

      const passwordMatches = await bcrypt.compare(
        password,
        superAdmin.passwordHash,
      );

      if (!passwordMatches) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
      }

      if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
      }

      const token = jwt.sign(
        {
          sub: superAdmin._id.toString(),
          role: "super_admin",
          type: "super_admin",
        },
        process.env.JWT_SECRET,
        { expiresIn: "8h" },
      );

      return res.status(200).json({
        success: true,
        message: "SuperAdmin login successful.",
        token,
        user: {
          id: superAdmin._id,
          name: superAdmin.name,
          email: superAdmin.email,
          role: "super_admin",
        },
      });
    }

    // Existing customer/vendor login validation.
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

    if (user.email) sendTemplate(user.email, "securityAlert", user.fullName || "User", `Login at ${new Date().toISOString()}`).catch(() => {});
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

router.post("/forgot-password/email", async (req, res) => {
  try {
    const normalizedEmail = String(req.body.email || "")
      .trim()
      .toLowerCase();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (normalizedEmail.length > 254 || !emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    const genericMessage =
      "If an account exists with that email address, a password reset link will be sent.";

    const user = await User.findOne({
      email: normalizedEmail,
      accountStatus: "active",
    });

    // Do not reveal whether an account exists.
    if (!user) {
      return res.status(200).json({ message: genericMessage });
    }

    // Only send reset links to verified Firebase email addresses.
    const firebaseUser = await firebaseAuth.getUser(user.firebaseUid);

    if (
      !firebaseUser.emailVerified ||
      firebaseUser.email?.toLowerCase() !== normalizedEmail
    ) {
      return res.status(200).json({ message: genericMessage });
    }
    if (
      !process.env.BREVO_API_KEY ||
      !process.env.EMAIL_USER ||
      !process.env.FRONTEND_URL
    ) {
      throw new Error("Password reset email configuration is incomplete.");
    }

    // Generate a cryptographically secure random token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only its SHA-256 hash.
    const tokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Invalidate previous reset links for this account.
    await PasswordResetToken.deleteMany({
      firebaseUid: user.firebaseUid,
    });

    // Store the new token for 30 minutes.
    await PasswordResetToken.create({
      firebaseUid: user.firebaseUid,
      tokenHash,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    const frontendUrl = process.env.FRONTEND_URL.replace(/\/+$/, "");
    const resetUrl = new URL("/reset-password", frontendUrl);
    resetUrl.searchParams.set("token", resetToken);

    const emailResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "Harevent",
          email: process.env.EMAIL_USER,
        },
        to: [
          {
            email: normalizedEmail,
          },
        ],
        subject: "Reset your HarEvent password",
        htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto;">
          <h2>Reset your HarEvent password</h2>
          <p>We received a request to reset your password.</p>
          <p>Click the button below to choose a new password.</p>
          <a
            href="${resetUrl.toString()}"
            style="display:inline-block;padding:12px 24px;background:#D4145A;color:white;text-decoration:none;border-radius:24px;"
          >
            Reset Password
          </a>
          <p>This link expires in 30 minutes and can only be used once.</p>
          <p>If you did not request this, you can ignore this email.</p>
        </div>
      `,
      }),
    });

    if (!emailResponse.ok) {
      const errorDetails = await emailResponse.text();

      console.error("Brevo API error:", emailResponse.status, errorDetails);

      throw new Error("Brevo email delivery failed");
    }

    const emailResult = await emailResponse.json();

    return res.status(200).json({ message: genericMessage });
  } catch (error) {
    console.error("Password reset email error:", error);

    return res.status(500).json({
      message:
        "Unable to process your password reset request. Please try again.",
    });
  }
});

router.post("/reset-password/email", async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        message: "Invalid or expired password reset link.",
      });
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      return res.status(400).json({
        message: "Password must be between 8 and 128 characters.",
      });
    }

    // Hash the received token before looking it up.
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const resetRecord = await PasswordResetToken.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });

    if (!resetRecord) {
      return res.status(400).json({
        message: "Invalid or expired password reset link.",
      });
    }

    const user = await User.findOne({
      firebaseUid: resetRecord.firebaseUid,
      accountStatus: "active",
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired password reset link.",
      });
    }

    // 1. Update the Firebase Authentication password.
    await firebaseAuth.updateUser(user.firebaseUid, {
      password: newPassword,
    });

    // 2. Synchronize the MongoDB password hash.
    const passwordHash = await bcrypt.hash(newPassword, 12);

    const updateResult = await User.updateOne(
      {
        firebaseUid: user.firebaseUid,
        accountStatus: "active",
      },
      {
        $set: { passwordHash },
      },
    );

    if (updateResult.matchedCount !== 1) {
      throw new Error("Unable to synchronize the account password.");
    }

    // 3. Invalidate all reset links for this account.
    await PasswordResetToken.deleteMany({
      firebaseUid: user.firebaseUid,
    });

    return res.status(200).json({
      message: "Your password has been updated successfully.",
    });
  } catch (error) {
    console.error("Email password reset error:", error);

    return res.status(500).json({
      message: "Unable to reset your password. Please try again.",
    });
  }
});


// EMAIL OTP LOGIN AND VERIFICATION
// POST /api/auth/email/send-otp
// POST /api/auth/email/verify-otp
const EMAIL_OTP_EXPIRY_MINUTES = 10;
const EMAIL_OTP_MAX_ATTEMPTS = 5;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmailOtpRequest(body = {}) {
  const email = String(body.email || "").trim().toLowerCase();
  const purpose = body.purpose === "verify-email" ? "verify-email" : "login";
  return { email, purpose };
}

router.post("/email/send-otp", async (req, res) => {
  try {
    const { email, purpose } = normalizeEmailOtpRequest(req.body);
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: "A valid email address is required." });
    }

    const user = await User.findOne({ email, accountStatus: "active" });
    // Respond generically so this endpoint cannot be used to enumerate accounts.
    console.log("Email OTP send requested for", email, "-", purpose);
    if (user) {
      const otp = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
      await EmailOtp.deleteMany({ email, purpose, consumedAt: null });
      const record = await EmailOtp.create({
        email,
        purpose,
        otpHash: await bcrypt.hash(otp, 10),
        expiresAt: new Date(Date.now() + EMAIL_OTP_EXPIRY_MINUTES * 60 * 1000),
      });
      try {
        await sendTemplate(
          email,
          purpose === "verify-email" ? "verifyEmail" : "loginOtp",
          user.fullName || "there",
          otp,
        );
        console.log("Email OTP sent successfully to", email, "-", purpose);
      } catch (error) {
        await EmailOtp.deleteOne({ _id: record._id });
        console.error("Email OTP send failed for", email, "-", purpose, "-", error.message);
        throw error;
      }
    }

    return res.status(200).json({
      message: "If an active account exists for this email, an OTP has been sent.",
      expiresInMinutes: EMAIL_OTP_EXPIRY_MINUTES,
    });
  } catch (error) {
    console.error("Email OTP send error:", error);
    return res.status(502).json({ message: "Unable to send the OTP email. Please try again." });
  }
});

router.post("/email/verify-otp", async (req, res) => {
  try {
    const { email, purpose } = normalizeEmailOtpRequest(req.body);
    const otp = String(req.body?.otp || req.body?.code || "").trim();
    if (!EMAIL_PATTERN.test(email) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "A valid email address and 6-digit OTP are required." });
    }

    const record = await EmailOtp.findOne({
      email,
      purpose,
      consumedAt: null,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 }).select("+otpHash");
    if (!record || record.attempts >= EMAIL_OTP_MAX_ATTEMPTS) {
      return res.status(400).json({ message: "Invalid or expired OTP. Please request a new one." });
    }

    if (!(await bcrypt.compare(otp, record.otpHash))) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ message: "Invalid or expired OTP. Please request a new one." });
    }

    const user = await User.findOne({ email, accountStatus: "active" });
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP. Please request a new one." });
    }

    record.consumedAt = new Date();
    await record.save();
    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      await user.save();
    }

    const response = {
      message: purpose === "verify-email" ? "Email verified successfully." : "Email OTP verified successfully.",
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        isEmailVerified: true,
      },
    };
    if (purpose === "login") {
      if (!user.firebaseUid) {
        return res.status(409).json({ message: "This account cannot use email OTP login yet." });
      }
      response.customToken = await firebaseAuth.createCustomToken(user.firebaseUid);
    }
    return res.status(200).json(response);
  } catch (error) {
    console.error("Email OTP verification error:", error);
    return res.status(500).json({ message: "Unable to verify the OTP. Please try again." });
  }
});

module.exports = router;
