require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const SubscriptionPlan = require("../models/SubscriptionPlan");

async function seedSubscriptionPlans() {
  try {
    await connectDB();

    // Check whether BASIC already exists.
    const existingBasic = await SubscriptionPlan.findOne({
      name: "BASIC",
    });

    if (existingBasic) {
      console.log("BASIC plan already exists.");
      console.log({
        id: existingBasic._id,
        isActive: existingBasic.isActive,
      });

      return;
    }

    // Create the default BASIC subscription plan.
    const basicPlan = await SubscriptionPlan.create({
      name: "BASIC",
      priceAmount: 0,
      currency: "INR",
      billingPeriod: "none",
      features: {
        entitlements: {},
        limits: {},
      },
      isActive: true,
    });

    console.log("BASIC subscription plan created successfully.");

    console.log({
      id: basicPlan._id,
      name: basicPlan.name,
      slug: basicPlan.slug,
      displayPriority: basicPlan.displayPriority,
      priceAmount: basicPlan.priceAmount,
      isActive: basicPlan.isActive,
    });
  } catch (error) {
    console.error("Subscription plan seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedSubscriptionPlans();
