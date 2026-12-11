const mongoose = require("mongoose");
require("dotenv").config({ quiet: true });

const configureMongoDns = require("../config/mongoDns");
const Category = require("../models/Category");
const VendorService = require("../models/VendorService");

const { VENDOR_SERVICE_DATA, slugify } = require("./seedReferenceData");

async function seedVendorServices() {
  const args = process.argv.slice(2);
  const compareOnly = args.includes("--compare");
  const apply = args.includes("--apply");
  const confirmed = args.includes("--confirm-dev");

  if (compareOnly === apply) {
    throw new Error("Specify either --compare or --apply --confirm-dev.");
  }

  if (apply && !confirmed) {
    throw new Error("Applying changes requires --apply --confirm-dev.");
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from .env.");
  }

  if (apply && process.env.SEED_TARGET !== "development") {
    throw new Error("SEED_TARGET must be set to development before applying.");
  }

  configureMongoDns(process.env.MONGODB_DNS_SERVERS);

  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to MongoDB.");

    const categories = await Category.find({
      parentId: null,
      isActive: true,
    }).lean();

    const categoryMap = new Map(
      categories.map((category) => [category.slug, category]),
    );

    const operations = [];
    let totalServices = 0;

    for (const group of VENDOR_SERVICE_DATA) {
      const categorySlug = slugify(group.categoryName);
      const category = categoryMap.get(categorySlug);

      if (!category) {
        throw new Error(
          `Active main category not found: ${group.categoryName}`,
        );
      }

      group.services.forEach((serviceName, index) => {
        const slug = slugify(serviceName);

        operations.push({
          updateOne: {
            filter: {
              categoryId: category._id,
              slug,
            },
            update: {
              $set: {
                name: serviceName,
                slug,
                categoryId: category._id,
                sortOrder: index + 1,
              },
              $setOnInsert: {
                description: "",
                isActive: true,
              },
            },
            upsert: true,
          },
        });

        totalServices++;
      });
    }

    console.log("\nVendorService seed summary");
    console.log("--------------------------");
    console.log(`Categories: ${VENDOR_SERVICE_DATA.length}`);
    console.log(`Services: ${totalServices}`);
    console.log(`Operations: ${operations.length}`);

    if (compareOnly) {
      console.log("\nCompare completed. No database records were modified.");
      return;
    }

    const result = await VendorService.bulkWrite(operations, { ordered: true });

    console.log("\nVendorService seed completed.");
    console.log(`Inserted: ${result.upsertedCount}`);
    console.log(`Updated: ${result.modifiedCount}`);
    console.log(`Matched: ${result.matchedCount}`);

    const finalCount = await VendorService.countDocuments();

    console.log(`Total VendorService records: ${finalCount}`);
  } finally {
    await mongoose.disconnect();
  }
}

seedVendorServices().catch((error) => {
  console.error("VendorService seed failed:", error.message);
  process.exitCode = 1;
});
