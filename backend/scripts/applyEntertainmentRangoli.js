
"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const mongoose = require("mongoose");

const configureMongoDns = require("../config/mongoDns");

const Category = require("../models/Category");
const EventType = require("../models/EventType");
const VendorService = require("../models/VendorService");

const source = require("./seedReferenceData");

const {
  buildPlan,
  validateProposedState,
  inspectIndexes,
  requireTransactions,
  verifyDevelopmentTarget,
  databaseFromUri,
  createRecovery,
  durableWrite,
} = require("./referenceDataSeed");

// Only these two parent categories are allowed.
const TARGET_PARENT_IDS = new Set([
  "6af81107853bb4f9f1491210", // Entertainment
  "6af81107853bb4f9f1491214", // Rangoli Artists
]);

const PLAN_PATH = path.resolve(
  process.cwd(),
  "entertainment-rangoli-plan.json"
);

const RECOVERY_ROOT = path.join(
  __dirname,
  "..",
  ".seed-recovery"
);

function fail(message) {
  const error = new Error(message);
  error.seedMessage = message;
  throw error;
}

function parseArgs(argv) {
  const allowed = new Set([
    "--check",
    "--apply",
    "--confirm-dev",
  ]);

  if (argv.some((arg) => !allowed.has(arg))) {
    fail("Use --check OR --apply --confirm-dev.");
  }

  const flags = new Set(argv);

  if (flags.size !== argv.length) {
    fail("Duplicate command-line flags are not allowed.");
  }

  const check = flags.has("--check");
  const apply = flags.has("--apply");

  if (
    check === apply ||
    flags.has("--confirm-dev") !== apply
  ) {
    fail("Use --check OR --apply --confirm-dev.");
  }

  return {
    mode: apply ? "apply" : "check",
  };
}

function objectIdString(value) {
  if (value && typeof value.toHexString === "function") {
    return value.toHexString();
  }

  if (
    value &&
    value._id &&
    typeof value._id.toHexString === "function"
  ) {
    return value._id.toHexString();
  }

  return value == null ? value : String(value);
}

function normalize(value) {
  if (value == null || typeof value !== "object") {
    return value;
  }

  if (typeof value.toHexString === "function") {
    return value.toHexString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map(normalize);
  }

  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, normalize(value[key])])
  );
}

function same(a, b) {
  return (
    JSON.stringify(normalize(a)) ===
    JSON.stringify(normalize(b))
  );
}

async function loadSnapshot(db, session) {
  const options = session ? { session } : {};

  const categories = await db
    .collection("categories")
    .find({}, options)
    .toArray();

  const events = await db
    .collection("eventtypes")
    .find({}, options)
    .toArray();

  const vendorServices = await db
    .collection("vendorservices")
    .find({}, options)
    .toArray();

  const vendors = await db
    .collection("vendors")
    .find(
      {},
      {
        ...options,
        projection: {
          categoryIds: 1,
          selectedCategories: 1,
          eventTypeIds: 1,
        },
      }
    )
    .toArray();

  return {
    categories,
    events,
    vendorServices,
    vendors,
  };
}

async function readSavedPlan() {
  let saved;

  try {
    saved = JSON.parse(
      await fs.readFile(PLAN_PATH, "utf8")
    );
  } catch {
    fail(
      "Cannot read entertainment-rangoli-plan.json from the backend directory."
    );
  }

  if (saved.database !== process.env.SEED_DEV_DATABASE) {
    fail(
      "Saved plan database does not match SEED_DEV_DATABASE."
    );
  }

  if (saved.sourceReadyToApply !== true) {
    fail(
      "Saved comparison was not marked ready to apply."
    );
  }

  if (
    saved.counts?.categories !== 19 ||
    saved.counts?.vendorServices !== 19 ||
    saved.counts?.total !== 38
  ) {
    fail(
      "Saved plan must contain exactly 19 category and 19 vendor-service insertions."
    );
  }

  if (
    !Array.isArray(saved.changes) ||
    saved.changes.length !== 38
  ) {
    fail(
      "Saved plan must contain exactly 38 changes."
    );
  }

  return saved;
}

function scopeFreshChanges(fullPlan, saved, snapshot) {
  const expected = new Map();
  const savedIds = new Set();

  for (const entry of saved.changes) {
    if (
      entry.action !== "insert" ||
      !["categories", "vendorServices"].includes(
        entry.collection
      )
    ) {
      fail(
        "Saved plan contains a non-insert or disallowed collection."
      );
    }

    if (!/^[a-f0-9]{24}$/i.test(entry.id)) {
      fail(
        "Saved plan contains an invalid MongoDB document ID."
      );
    }

    const key = `${entry.collection}/${entry.slug}`;

    if (expected.has(key)) {
      fail(
        "Saved plan contains duplicate collection/slug identities."
      );
    }

    if (savedIds.has(entry.id)) {
      fail(
        "Saved plan contains duplicate document IDs."
      );
    }

    savedIds.add(entry.id);
    expected.set(key, entry);
  }

  const scoped = fullPlan.changes.filter((entry) => {
    if (entry.action !== "insert") {
      return false;
    }

    if (entry.collection === "categories") {
      return TARGET_PARENT_IDS.has(
        objectIdString(entry.after.parentId)
      );
    }

    if (entry.collection === "vendorServices") {
      return TARGET_PARENT_IDS.has(
        objectIdString(entry.after.categoryId)
      );
    }

    return false;
  });

  if (scoped.length !== 38) {
    fail(
      `Fresh database plan contains ${scoped.length} scoped insertions, not 38.`
    );
  }

  const seen = new Set();

  const existingIds = new Set([
    ...snapshot.categories.map((doc) =>
      objectIdString(doc._id)
    ),
    ...snapshot.vendorServices.map((doc) =>
      objectIdString(doc._id)
    ),
    ...snapshot.events.map((doc) =>
      objectIdString(doc._id)
    ),
  ]);

  for (const entry of scoped) {
    const key = `${entry.collection}/${entry.slug}`;

    const expectedEntry = expected.get(key);

    if (!expectedEntry) {
      fail(
        `Fresh plan contains an unapproved insertion: ${key}.`
      );
    }

    seen.add(key);

    if (existingIds.has(expectedEntry.id)) {
      fail(
        `Saved ID already exists in MongoDB: ${expectedEntry.id}.`
      );
    }

    const actualFields = Object.keys(entry.after)
      .filter(
        (field) =>
          ![
            "_id",
            "__v",
            "createdAt",
            "updatedAt",
          ].includes(field)
      )
      .sort();

    const savedFields = expectedEntry.fields
      .map((field) => field.field)
      .sort();

    if (!same(actualFields, savedFields)) {
      fail(`Field list changed for ${key}.`);
    }

    for (const field of expectedEntry.fields) {
      if (field.before !== null) {
        fail(
          `Saved insertion unexpectedly has a before value: ${key}/${field.field}.`
        );
      }

      if (
        !same(
          entry.after[field.field],
          field.after
        )
      ) {
        fail(
          `Saved value no longer matches fresh plan: ${key}/${field.field}.`
        );
      }
    }

    if (
      entry.collection === "categories" &&
      !TARGET_PARENT_IDS.has(
        objectIdString(entry.after.parentId)
      )
    ) {
      fail(
        `Category has an unexpected parent: ${entry.slug}.`
      );
    }

    if (
      entry.collection === "vendorServices" &&
      !TARGET_PARENT_IDS.has(
        objectIdString(entry.after.categoryId)
      )
    ) {
      fail(
        `Vendor service has an unexpected category: ${entry.slug}.`
      );
    }

    // Restore the reviewed MongoDB ID.
    const reviewedId = new mongoose.Types.ObjectId(
      expectedEntry.id
    );

    entry.after._id = reviewedId;
    entry.id = expectedEntry.id;
  }

  if (seen.size !== expected.size) {
    fail(
      "One or more saved insertions are missing from the fresh plan."
    );
  }

  const categoryCount = scoped.filter(
    (entry) => entry.collection === "categories"
  ).length;

  const vendorServiceCount = scoped.filter(
    (entry) => entry.collection === "vendorServices"
  ).length;

  if (
    categoryCount !== 19 ||
    vendorServiceCount !== 19
  ) {
    fail(
      "Scoped insertion counts do not match 19 categories and 19 vendor services."
    );
  }

  return scoped;
}

async function verifyScopedState(
  db,
  session,
  snapshot,
  scoped
) {
  const actual = await loadSnapshot(db, session);

  if (
    actual.categories.length !==
    snapshot.categories.length + 19
  ) {
    fail(
      "Category count after insertion is incorrect."
    );
  }

  if (
    actual.vendorServices.length !==
    snapshot.vendorServices.length + 19
  ) {
    fail(
      "Vendor-service count after insertion is incorrect."
    );
  }

  if (
    actual.events.length !== snapshot.events.length
  ) {
    fail(
      "EventType count changed unexpectedly."
    );
  }

  const actualByCollection = {
    categories: new Map(
      actual.categories.map((doc) => [
        objectIdString(doc._id),
        doc,
      ])
    ),

    vendorServices: new Map(
      actual.vendorServices.map((doc) => [
        objectIdString(doc._id),
        doc,
      ])
    ),
  };

  for (const entry of scoped) {
    const document =
      actualByCollection[entry.collection].get(
        entry.id
      );

    if (!document) {
      fail(
        `Inserted document is missing: ${entry.collection}/${entry.id}.`
      );
    }

    for (
      const field of Object.keys(entry.after).filter(
        (key) =>
          ![
            "createdAt",
            "updatedAt",
            "__v",
          ].includes(key)
      )
    ) {
      if (
        !same(
          document[field],
          entry.after[field]
        )
      ) {
        fail(
          `Inserted document verification failed: ${entry.collection}/${entry.id}/${field}.`
        );
      }
    }
  }

await validateProposedState(
  actual,
  Category,
  EventType,
  VendorService,
  snapshot
);

  return actual;
}

async function main() {
  const options = parseArgs(
    process.argv.slice(2)
  );

  require("dotenv").config({ quiet: true });

  const uri = (
    process.env.MONGODB_URI || ""
  ).trim();

  if (
    !uri ||
    uri ===
      "replace_with_your_mongodb_connection_string"
  ) {
    fail(
      "Set MONGODB_URI before running this script."
    );
  }

  verifyDevelopmentTarget(
    databaseFromUri(uri),
    process.env
  );

  const saved = await readSavedPlan();

  let session;
  let recovery;
  let commitAttempted = false;
  let committed = false;

  try {
    configureMongoDns(
      process.env.MONGODB_DNS_SERVERS
    );

    await mongoose.connect(uri, {
      autoIndex: false,
      autoCreate: false,
      serverSelectionTimeoutMS: 10000,
    });

    const db = mongoose.connection.db;
    const dbName = db.databaseName;

    verifyDevelopmentTarget(
      dbName,
      process.env
    );

    await requireTransactions(db);

    const indexProblems = await inspectIndexes(db);

    if (indexProblems.length) {
      fail(indexProblems.join(" "));
    }

    if (options.mode === "apply") {
      session = await mongoose.startSession();

      session.startTransaction({
        readConcern: {
          level: "snapshot",
        },
        writeConcern: {
          w: "majority",
        },
        readPreference: "primary",
      });
    }

    const snapshot = await loadSnapshot(
      db,
      session
    );

    const fullPlan = await buildPlan({
      snapshot,
      categoryData: source.CATEGORY_DATA,
      eventData: source.EVENT_TYPE_DATA,
      vendorServiceData:
        source.VENDOR_SERVICE_DATA,
      slugify: source.slugify,
      Category,
      EventType,
      VendorService,
      reconciliation: {},
    });

await validateProposedState(
  fullPlan.state,
  Category,
  EventType,
  VendorService,
  snapshot
);

    if (fullPlan.unresolved.length) {
      fail(
        "Fresh plan has unresolved reference-data records; refusing scoped apply."
      );
    }

    const scoped = scopeFreshChanges(
      fullPlan,
      saved,
      snapshot
    );

    const report = {
      database: dbName,
      mode: options.mode,
      ready: true,
      categories: scoped.filter(
        (entry) =>
          entry.collection === "categories"
      ).length,
      vendorServices: scoped.filter(
        (entry) =>
          entry.collection === "vendorServices"
      ).length,
      total: scoped.length,
      eventTypeWrites: 0,
      otherWrites: 0,
      note:
        "Only the exact saved Entertainment and Rangoli insertion IDs are in scope.",
    };

    console.log(
      JSON.stringify(report, null, 2)
    );

    if (options.mode === "check") {
      return;
    }

    const scopedPlan = {
      ...fullPlan,
      changes: scoped,
    };

    recovery = await createRecovery(
      dbName,
      snapshot,
      scopedPlan,
      RECOVERY_ROOT
    );

    console.log(
      `Verified backup and journal: ${recovery.directory}`
    );

    for (const [
      collection,
      actualName,
    ] of [
      ["categories", "categories"],
      ["vendorServices", "vendorservices"],
    ]) {
      const entries = scoped.filter(
        (entry) =>
          entry.collection === collection
      );

      if (!entries.length) {
        continue;
      }

      const operations = entries.map(
        (entry) => ({
          insertOne: {
            document: {
              ...entry.after,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          },
        })
      );

      await recovery.append({
        status: "writing",
        collection: actualName,
        count: entries.length,
      });

      const result = await db
        .collection(actualName)
        .bulkWrite(
          operations,
          {
            session,
            ordered: true,
          }
        );

      if (
        result.insertedCount !== entries.length
      ) {
        fail(
          `Inserted count mismatch for ${actualName}.`
        );
      }
    }

    await verifyScopedState(
      db,
      session,
      snapshot,
      scoped
    );

    await recovery.append({
      status: "verified-before-commit",
    });

    commitAttempted = true;

    await session.commitTransaction();

    committed = true;

    await recovery.append({
      status: "committed",
    });

    await verifyScopedState(
      db,
      undefined,
      snapshot,
      scoped
    );

    await recovery.append({
      status: "verified-after-commit",
    });

    await durableWrite(
      path.join(
        recovery.directory,
        "report.json"
      ),
      JSON.stringify(
        {
          ...report,
          status: "committed-and-verified",
        },
        null,
        2
      )
    );

    console.log(
      "Entertainment and Rangoli insertions committed and verified."
    );
  } catch (error) {
    let status = committed
      ? "committed-followup-failed"
      : commitAttempted
        ? "commit-outcome-unknown"
        : "failed-before-writes";

    if (session?.inTransaction()) {
      try {
        await session.abortTransaction();

        if (!commitAttempted) {
          status = "aborted";
        }
      } catch {
        if (!commitAttempted) {
          status = "abort-unconfirmed";
        }
      }
    }

    if (recovery) {
      const failure = {
        status,
        reason:
          error.seedMessage ||
          "Database or local recovery-file operation failed.",
        recoveryDirectory: recovery.directory,
      };

      try {
        await recovery.append(failure);

        await durableWrite(
          path.join(
            recovery.directory,
            "failure.json"
          ),
          JSON.stringify(
            failure,
            null,
            2
          )
        );
      } catch {
        console.error(
          "Could not update recovery files; inspect the existing backup and journal."
        );
      }

      console.error(
        `Execution status: ${status}. Recovery files: ${recovery.directory}`
      );
    }

    throw error;
  } finally {
    try {
      if (session) {
        await session.endSession();
      }
    } finally {
      await mongoose.disconnect();
    }
  }
}

main().catch((error) => {
  console.error(
    "Entertainment/Rangoli scoped seed failed:",
    error.seedMessage || error.message || error
  );

  process.exitCode = 1;
});
