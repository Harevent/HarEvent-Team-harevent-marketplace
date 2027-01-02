const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Customer = require("../models/Customer");
const generatePublicId = require("../utils/generatePublicId");
const { sendTemplate } = require("../services/emailService");

const {
  customerRegistrationSchema,
} = require("../validators/customerValidator");

async function registerCustomer(req, res, next) {
  const validation = customerRegistrationSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid customer registration details.",
      errors: validation.error.issues,
    });
  }

  const {
    name,
    email,
    password,
    phoneNumber,
    city,
    cityCode,
    district,
    districtCode,
    state,
    stateCode,
  } = validation.data;

  // Firebase identity must come from the authentication middleware.
  const firebaseUser = req.firebaseUser;

  if (!firebaseUser?.firebaseUid || !firebaseUser?.phoneNumber) {
    return res.status(401).json({
      success: false,
      message: "Verified Firebase identity is required.",
    });
  }

  // Never trust a frontend phone number without comparing it
  // against the phone number verified by Firebase.
  if (phoneNumber !== firebaseUser.phoneNumber) {
    return res.status(403).json({
      success: false,
      message: "Phone number does not match the verified Firebase number.",
    });
  }

  let session;

  try {
    // Check existing Firebase UID or phone number.
    const existingUsers = await User.find({
      $or: [
        { firebaseUid: firebaseUser.firebaseUid },
        { phoneNumber: firebaseUser.phoneNumber },
      ],
    }).select("role");

    const hasDifferentRole = existingUsers.some(
      (user) => user.role !== "customer",
    );

    if (hasDifferentRole) {
      return res.status(403).json({
        success: false,
        message: "This identity is already registered with a different role.",
      });
    }

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Customer account is already registered.",
      });
    }

    // Hash only after validation and duplicate checks.
    const passwordHash = await bcrypt.hash(password, 12);

    session = await mongoose.startSession();

    let registeredUser;
    let registeredCustomer;

    await session.withTransaction(async () => {
      const customerId = await generatePublicId("HEC");

      const [user] = await User.create(
        [
          {
            firebaseUid: firebaseUser.firebaseUid,
            phoneNumber: firebaseUser.phoneNumber,
            fullName: name,
            email: email.toLowerCase(),
            passwordHash,
            role: "customer",
            customerId: customerId,
            accountStatus: "active",
          },
        ],
        { session },
      );

      const [customer] = await Customer.create(
        [
          {
            userId: user._id,
            city,
            cityCode,
            district,
            districtCode,
            state,
            stateCode,
          },
        ],
        { session },
      );

      registeredUser = user;
      registeredCustomer = customer;
    });
    sendTemplate(email, "welcome", name);
    if (process.env.ADMIN_EMAIL) sendTemplate(process.env.ADMIN_EMAIL, "adminAlert", "New customer registered", name + " (" + email + ") just registered as a customer.");
    
    return res.status(201).json({
      success: true,
      message: "Customer registered successfully.",
      data: {
        userId: registeredUser._id,
        customerId: registeredUser.customerId,
        customerProfileId: registeredCustomer._id,
        name: registeredUser.fullName,
        email: registeredUser.email,
        phoneNumber: registeredUser.phoneNumber,
        role: registeredUser.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this identity already exists.",
      });
    }

    return next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

module.exports = { registerCustomer };
