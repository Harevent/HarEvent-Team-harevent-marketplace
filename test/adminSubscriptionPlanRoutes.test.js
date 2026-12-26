const process = require("node:process");

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/harevent_test";
process.env.FIREBASE_PROJECT_ID = "harevent-test";
process.env.CLIENT_URL = "http://localhost:5173";

const test = require("node:test");
const assert = require("node:assert/strict");

const { firebaseAuth } = require("../config/firebase");

const User = require("../models/User");
const Admin = require("../models/Admin");
const Customer = require("../models/Customer");
const Vendor = require("../models/Vendor");
const SubscriptionPlan = require("../models/SubscriptionPlan");

const app = require("../app");

const adminUserId = "507f1f77bcf86cd799439012";
const adminId = "507f1f77bcf86cd799439013";
const vendorId = "507f1f77bcf86cd799439021";
const goldPlanId = "507f1f77bcf86cd799439041";
const basicPlanId = "507f1f77bcf86cd799439042";

const endpoint = (planId) =>
  `/api/admin/subscriptions/plans/${planId}/price`;

async function startServer() {
  const server = app.listen(0);

  await new Promise((resolve) => server.once("listening", resolve));

  return {
    server,
    baseUrl: `http://127.0.0.1:${server.address().port}`,
  };
}

async function closeServer(server) {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function mockAuthentication(t, role = "admin", adminType = "admin") {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-admin-plan-price-test",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: adminUserId,
    firebaseUid: "firebase-admin-plan-price-test",
    phoneNumber: "+911234567890",
    role,
    accountStatus: "active",
  }));

  if (role === "admin") {
    t.mock.method(Admin, "findOne", async () => ({
      _id: adminId,
      userId: adminUserId,
adminType,
department: adminType === "super_admin" ? null : "subscription_manager",    }));
  }

  if (role === "customer") {
    t.mock.method(Customer, "findOne", async () => ({
      _id: adminId,
      userId: adminUserId,
    }));
  }

  if (role === "vendor") {
    t.mock.method(Vendor, "findOne", async () => ({
      _id: vendorId,
      userId: adminUserId,
      approvalStatus: "approved",
      isActive: true,
      deletedAt: null,
    }));
  }
}

async function sendPriceUpdate(baseUrl, planId, priceAmount) {
  return fetch(`${baseUrl}${endpoint(planId)}`, {
    method: "PATCH",
    headers: {
      Authorization: "Bearer valid-test-token",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ priceAmount }),
  });
}

// 1. Unauthenticated users cannot update plan prices.
test("PATCH plan price returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}${endpoint(goldPlanId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceAmount: 4999 }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 2. Customers cannot update plan prices.
test("PATCH plan price returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await sendPriceUpdate(
      baseUrl,
      goldPlanId,
      4999,
    );

    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 3. Vendors cannot update plan prices.
test("PATCH plan price returns 403 for a vendor", async (t) => {
  mockAuthentication(t, "vendor");

  const { server, baseUrl } = await startServer();

  try {
    const response = await sendPriceUpdate(
      baseUrl,
      goldPlanId,
      4999,
    );

    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 4. Admin can update the Gold plan price.
test("PATCH plan price allows admin to update Gold", async (t) => {
  mockAuthentication(t);

  let saved = false;

  const plan = {
    _id: goldPlanId,
    name: "GOLD",
    slug: "gold",
    priceAmount: 2999,
    currency: "INR",
    save: async function () {
      saved = true;
      return this;
    },
  };

  t.mock.method(SubscriptionPlan, "findById", async (id) => {
    assert.equal(id, goldPlanId);
    return plan;
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await sendPriceUpdate(
      baseUrl,
      goldPlanId,
      4999,
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.name, "GOLD");
    assert.equal(body.data.priceAmount, 4999);
    assert.equal(body.data.currency, "INR");
    assert.equal(plan.priceAmount, 4999);
    assert.equal(saved, true);
  } finally {
    await closeServer(server);
  }
});

// 5. Super admin can update the Platinum plan price.
test("PATCH plan price allows super_admin to update Platinum", async (t) => {
  mockAuthentication(t, "admin", "super_admin");

  const platinumPlanId = "507f1f77bcf86cd799439043";

  const plan = {
    _id: platinumPlanId,
    name: "PLATINUM",
    slug: "platinum",
    priceAmount: 7999,
    currency: "INR",
    save: async function () {
      return this;
    },
  };

  t.mock.method(SubscriptionPlan, "findById", async () => plan);

  const { server, baseUrl } = await startServer();

  try {
    const response = await sendPriceUpdate(
      baseUrl,
      platinumPlanId,
      9999,
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.name, "PLATINUM");
    assert.equal(body.data.priceAmount, 9999);
  } finally {
    await closeServer(server);
  }
});

// 6. Basic plan price cannot be changed.
test("PATCH plan price rejects changes to Basic", async (t) => {
  mockAuthentication(t);

  const plan = {
    _id: basicPlanId,
    name: "BASIC",
    slug: "basic",
    priceAmount: 0,
    currency: "INR",
    save: async function () {
      assert.fail("Basic plan must not be saved");
    },
  };

  t.mock.method(SubscriptionPlan, "findById", async () => plan);

  const { server, baseUrl } = await startServer();

  try {
    const response = await sendPriceUpdate(
      baseUrl,
      basicPlanId,
      100,
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(plan.priceAmount, 0);
  } finally {
    await closeServer(server);
  }
});

// 7. Invalid IDs and invalid request bodies are rejected.
test("PATCH plan price returns 400 for invalid IDs and prices", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const invalidIdResponse = await sendPriceUpdate(
      baseUrl,
      "invalid-id",
      4999,
    );

    assert.equal(invalidIdResponse.status, 400);

    const invalidBodies = [
      {},
      { priceAmount: -1 },
      { priceAmount: "4999" },
      { priceAmount: null },
      { priceAmount: 4999, currency: "USD" },
    ];

    for (const requestBody of invalidBodies) {
      const response = await fetch(
        `${baseUrl}${endpoint(goldPlanId)}`,
        {
          method: "PATCH",
          headers: {
            Authorization: "Bearer valid-test-token",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        },
      );

      const body = await response.json();

      assert.equal(response.status, 400);
      assert.equal(body.success, false);
    }
  } finally {
    await closeServer(server);
  }
});

// 8. Missing plans return 404.
test("PATCH plan price returns 404 when the plan does not exist", async (t) => {
  mockAuthentication(t);

  t.mock.method(SubscriptionPlan, "findById", async () => null);

  const { server, baseUrl } = await startServer();

  try {
    const response = await sendPriceUpdate(
      baseUrl,
      goldPlanId,
      4999,
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 9. Database errors return a safe 500 response.
test("PATCH plan price returns safe 500 when database update fails", async (t) => {
  mockAuthentication(t);

  t.mock.method(SubscriptionPlan, "findById", async () => {
    throw new Error("Sensitive database details");
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await sendPriceUpdate(
      baseUrl,
      goldPlanId,
      4999,
    );

    const body = await response.json();

    assert.equal(response.status, 500);
    assert.equal(body.success, false);
    assert.equal(body.message, "Internal server error");
    assert.equal(
      JSON.stringify(body).includes("Sensitive database details"),
      false,
    );
  } finally {
    await closeServer(server);
  }
});

const createPlanEndpoint = "/api/admin/subscriptions/plans";

const updatePlanEndpoint = (planId) =>
  `/api/admin/subscriptions/plans/${planId}`;

// 10. Admin can create a Gold subscription plan.
test("POST plans allows admin to create Gold plan", async (t) => {
  mockAuthentication(t);

  const newPlan = {
    _id: goldPlanId,
    name: "GOLD",
    slug: "gold",
    priceAmount: 4999,
    currency: "INR",
    billingPeriod: "yearly",
    features: {
      entitlements: { prioritySupport: true },
      limits: { enquiries: 100 },
    },
    isActive: true,
  };

  t.mock.method(SubscriptionPlan, "findOne", async () => null);

  t.mock.method(SubscriptionPlan, "create", async (data) => {
    assert.equal(data.name, "GOLD");
    assert.equal(data.slug, "gold");
    return newPlan;
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}${createPlanEndpoint}`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "GOLD",
          priceAmount: 4999,
          billingPeriod: "yearly",
          features: {
            entitlements: { prioritySupport: true },
            limits: { enquiries: 100 },
          },
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.name, "GOLD");
    assert.equal(body.data.priceAmount, 4999);
  } finally {
    await closeServer(server);
  }
});

// 11. Duplicate subscription plans cannot be created.
test("POST plans returns 409 when the plan already exists", async (t) => {
  mockAuthentication(t);

  t.mock.method(SubscriptionPlan, "findOne", async () => ({
    _id: goldPlanId,
    name: "GOLD",
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}${createPlanEndpoint}`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "GOLD",
          priceAmount: 4999,
          billingPeriod: "yearly",
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 12. Invalid plan creation data is rejected.
test("POST plans returns 400 for invalid plan data", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const invalidBodies = [
      {},
      { name: "SILVER", priceAmount: 1000, billingPeriod: "yearly" },
      { name: "GOLD", billingPeriod: "yearly" },
      { name: "BASIC", priceAmount: 100, billingPeriod: "yearly" },
      { name: "GOLD", priceAmount: -1, billingPeriod: "yearly" },
      { name: "GOLD", priceAmount: 1000, billingPeriod: "weekly" },
    ];

    for (const requestBody of invalidBodies) {
      const response = await fetch(
        `${baseUrl}${createPlanEndpoint}`,
        {
          method: "POST",
          headers: {
            Authorization: "Bearer valid-test-token",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        },
      );

      const body = await response.json();

      assert.equal(response.status, 400);
      assert.equal(body.success, false);
    }
  } finally {
    await closeServer(server);
  }
});

// 13. Admin can update plan features, limits and billing period.
test("PATCH plans allows admin to update plan settings", async (t) => {
  mockAuthentication(t);

  let saved = false;

  const plan = {
    _id: goldPlanId,
    name: "GOLD",
    slug: "gold",
    billingPeriod: "yearly",
    features: {},
    isActive: true,
    save: async function () {
      saved = true;
      return this;
    },
  };

  t.mock.method(SubscriptionPlan, "findById", async () => plan);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}${updatePlanEndpoint(goldPlanId)}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          billingPeriod: "monthly",
          features: {
            entitlements: { prioritySupport: true },
            limits: { enquiries: 200 },
          },
          isActive: false,
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(plan.billingPeriod, "monthly");
    assert.equal(plan.features.entitlements.prioritySupport, true);
    assert.equal(plan.features.limits.enquiries, 200);
    assert.equal(plan.isActive, false);
    assert.equal(saved, true);
  } finally {
    await closeServer(server);
  }
});

// 14. Invalid plan update data is rejected.
test("PATCH plans returns 400 for invalid update data", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const invalidBodies = [
      {},
      { billingPeriod: "weekly" },
      { isActive: "false" },
      { features: { limits: { enquiries: -1 } } },
      { unknownField: true },
    ];

    for (const requestBody of invalidBodies) {
      const response = await fetch(
        `${baseUrl}${updatePlanEndpoint(goldPlanId)}`,
        {
          method: "PATCH",
          headers: {
            Authorization: "Bearer valid-test-token",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        },
      );

      const body = await response.json();

      assert.equal(response.status, 400);
      assert.equal(body.success, false);
    }
  } finally {
    await closeServer(server);
  }
});

// 15. Updating a nonexistent plan returns 404.
test("PATCH plans returns 404 when the plan does not exist", async (t) => {
  mockAuthentication(t);

  t.mock.method(SubscriptionPlan, "findById", async () => null);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}${updatePlanEndpoint(goldPlanId)}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: false }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});
