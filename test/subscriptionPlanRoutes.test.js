
const process = require("node:process");

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/harevent_test";
process.env.FIREBASE_PROJECT_ID = "harevent-test";
process.env.CLIENT_URL = "http://localhost:5173";

const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const SubscriptionPlan = require("../models/SubscriptionPlan");
const app = require("../app");

const originalFind = SubscriptionPlan.find;

function createPlanQueryMock(plans) {
  const query = {
    selectedFields: null,
    sortOptions: null,

    select(fields) {
      this.selectedFields = fields;
      return this;
    },

    sort(options) {
      this.sortOptions = options;
      return this;
    },

    lean() {
      return Promise.resolve(plans);
    },
  };

  return query;
}

async function startServer() {
  const server = app.listen(0);

  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  return server;
}

async function closeServer(server) {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

test("GET /api/subscription-plans returns active plans in display order", async () => {
  const plans = [
    {
      _id: new mongoose.Types.ObjectId(),
      name: "PLATINUM",
      slug: "platinum",
      displayPriority: 1,
      priceAmount: 5000,
      currency: "INR",
      billingPeriod: "yearly",
      isActive: true,
    },
    {
      _id: new mongoose.Types.ObjectId(),
      name: "GOLD",
      slug: "gold",
      displayPriority: 2,
      priceAmount: 2500,
      currency: "INR",
      billingPeriod: "yearly",
      isActive: true,
    },
    {
      _id: new mongoose.Types.ObjectId(),
      name: "BASIC",
      slug: "basic",
      displayPriority: 3,
      priceAmount: 0,
      currency: "INR",
      billingPeriod: "yearly",
      isActive: true,
    },
  ];

  const query = createPlanQueryMock(plans);

  SubscriptionPlan.find = (filter) => {
    assert.deepEqual(filter, { isActive: true });
    return query;
  };

  let server;

  try {
    server = await startServer();

    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api/subscription-plans`,
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 3);

    assert.deepEqual(
      body.data.map((plan) => plan.name),
      ["PLATINUM", "GOLD", "BASIC"],
    );

    assert.deepEqual(query.sortOptions, { displayPriority: 1 });
    assert.ok(query.selectedFields.includes("priceAmount"));
    assert.ok(query.selectedFields.includes("features"));
  } finally {
    if (server) await closeServer(server);
    SubscriptionPlan.find = originalFind;
  }
});

test("GET /api/subscription-plans returns an empty array when no active plans exist", async () => {
  SubscriptionPlan.find = (filter) => {
    assert.deepEqual(filter, { isActive: true });
    return createPlanQueryMock([]);
  };

  let server;

  try {
    server = await startServer();

    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api/subscription-plans`,
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(body, {
      success: true,
      count: 0,
      data: [],
    });
  } finally {
    if (server) await closeServer(server);
    SubscriptionPlan.find = originalFind;
  }
});

test("GET /api/subscription-plans forwards database errors to the error handler", async () => {
  SubscriptionPlan.find = () => ({
    select() {
      return this;
    },

    sort() {
      return this;
    },

    lean() {
      return Promise.reject(new Error("Database connection failed"));
    },
  });

  let server;

  try {
    server = await startServer();

    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api/subscription-plans`,
    );

    const body = await response.json();

    assert.equal(response.status, 500);
    assert.deepEqual(body, {
      success: false,
      message: "Internal server error",
    });
  } finally {
    if (server) await closeServer(server);
    SubscriptionPlan.find = originalFind;
  }
});
