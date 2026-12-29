
const mongoose = require("mongoose");
const connectDB = require("../config/db");

const SubscriptionPlan = require("../models/SubscriptionPlan");
const PackageCategoryPrice = require("../models/PackageCategoryPrice");
const Category = require("../models/Category");

// All prices are in INR (rupees).
const PLANS = [
  {
    name: "BASIC",
    slug: "basic",
    displayPriority: 3,
  },
  {
    name: "GOLD",
    slug: "gold",
    displayPriority: 2,
  },
  {
    name: "PLATINUM",
    slug: "platinum",
    displayPriority: 1,
  },
];

// Pricing from the updated HarEvent-Package-Pricing.md.
// BASIC = FREE for every category.
const CATEGORY_PRICES = [
  {
    name: "Venues",
    aliases: ["Venues"],
    prices: { BASIC: 0, GOLD: 50000, PLATINUM: 70000 },
  },
  {
    name: "Caterers",
    aliases: ["Caterers"],
    prices: { BASIC: 0, GOLD: 50000, PLATINUM: 70000 },
  },
  {
    name: "Photographers",
    aliases: ["Photographers"],
    prices: { BASIC: 0, GOLD: 50000, PLATINUM: 70000 },
  },
  {
    name: "Decorators",
    aliases: ["Decorators"],
    prices: { BASIC: 0, GOLD: 50000, PLATINUM: 70000 },
  },
  {
    name: "DJs",
    aliases: ["DJs", "DJ'S"],
    prices: { BASIC: 0, GOLD: 50000, PLATINUM: 70000 },
  },
  {
    name: "Makeup Artists",
    aliases: ["Makeup Artists"],
    prices: { BASIC: 0, GOLD: 50000, PLATINUM: 70000 },
  },
  {
    name: "Mehndi Artists",
    aliases: ["Mehndi Artists"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Jewellery on Rent",
    aliases: ["Jewellery on Rent"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Invitation Cards / Designers",
    aliases: [
      "Invitation Cards / Designers",
      "Invitation Cars / Designers",
    ],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Choreographers",
    aliases: ["Choreographers"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Groom Wear",
    aliases: ["Groom Wear"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Bridal Wear",
    aliases: ["Bridal Wear"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Honeymoon",
    aliases: ["Honeymoon"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Gifts",
    aliases: ["Gifts"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Pandits",
    aliases: ["Pandits"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Rangoli Artists",
    aliases: ["Rangoli Artists"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
  {
    name: "Entertainment",
    aliases: ["Entertainment"],
    prices: { BASIC: 0, GOLD: 30000, PLATINUM: 50000 },
  },
];

function normalizeName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

async function seedPlans() {
  const planMap = new Map();

  for (const planData of PLANS) {
    let plan = await SubscriptionPlan.findOne({
      name: planData.name,
    });

    if (!plan) {
      // Create a new document so document-level validation runs.
      plan = new SubscriptionPlan({
        name: planData.name,
        slug: planData.slug,
        displayPriority: planData.displayPriority,
        isActive: true,
        currency: "INR",
        ...(planData.name === "BASIC"
          ? { priceAmount: 0 }
          : {}),
        features: {
          entitlements: {},
          limits: {},
        },
      });
    } else {
      // Preserve the existing immutable plan priority.
      if (plan.displayPriority !== planData.displayPriority) {
        throw new Error(
          `Priority mismatch for ${planData.name}: ` +
          `expected ${planData.displayPriority}, ` +
          `found ${plan.displayPriority}`,
        );
      }

      plan.isActive = true;
      plan.currency = "INR";

      if (planData.name === "BASIC") {
        plan.priceAmount = 0;
      }
    }

    await plan.save();

    planMap.set(planData.name, plan);

    console.log(`Plan ready: ${plan.name}`);
  }

  return planMap;
}

async function seedCategoryPrices(planMap) {
  const categories = await Category.find({
    parentId: null,
  }).lean();

  const categoryLookup = new Map();

  for (const category of categories) {
    categoryLookup.set(
      normalizeName(category.name),
      category,
    );

    categoryLookup.set(
      normalizeName(category.slug),
      category,
    );
  }

  // Resolve every category before inserting any prices.
  const resolvedCategories = [];

  for (const item of CATEGORY_PRICES) {
    let category = null;

    for (const alias of item.aliases) {
      category = categoryLookup.get(normalizeName(alias));

      if (category) break;
    }

    if (!category) {
      throw new Error(
        `Category not found in MongoDB: ${item.name}. ` +
        "Run the reference category seed first.",
      );
    }

    resolvedCategories.push({ item, category });
  }

  const operations = [];

  for (const { item, category } of resolvedCategories) {
    for (const [planName, amount] of Object.entries(item.prices)) {
      const plan = planMap.get(planName);

      if (!plan) {
        throw new Error(`Plan not found: ${planName}`);
      }

      operations.push({
        updateOne: {
          filter: {
            planId: plan._id,
            categoryId: category._id,
          },
          update: {
            $set: {
              amount,
              currency: "INR",
              isActive: true,
            },
            $setOnInsert: {
              planId: plan._id,
              categoryId: category._id,
            },
          },
          upsert: true,
        },
      });
    }
  }

  const result = await PackageCategoryPrice.bulkWrite(
    operations,
    { ordered: true },
  );

  console.log("\nPricing seed result:");
  console.log({
    matched: result.matchedCount,
    modified: result.modifiedCount,
    inserted: result.upsertedCount,
    totalPriceRecords: operations.length,
  });
}

async function runSeed() {
  try {
    await connectDB();

    console.log("\nStarting Harevent membership pricing seed...\n");

    const planMap = await seedPlans();

    await seedCategoryPrices(planMap);

    console.log("\nMembership pricing seeded successfully.");
    console.log("Plans: 3");
    console.log("Categories: 17");
    console.log("Expected price records: 51");
  } catch (error) {
    console.error("\nMembership pricing seed failed:");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
