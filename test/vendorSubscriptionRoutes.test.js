
const process = require("node:process");

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/harevent_test";
process.env.FIREBASE_PROJECT_ID = "harevent-test";
process.env.CLIENT_URL = "http://localhost:5173";

const test = require("node:test");
const assert = require("node:assert/strict");

const { firebaseAuth } = require("../config/firebase");
const User = require("../models/User");
const Customer = require("../models/Customer");
const Vendor = require("../models/Vendor");
const Category = require("../models/Category");
const SubscriptionPlan = require("../models/SubscriptionPlan");
const VendorSubscription = require("../models/VendorSubscription");

const app = require("../app");

const USER_ID = "507f1f77bcf86cd799439012";
const CUSTOMER_ID = "507f1f77bcf86cd799439013";
const VENDOR_ID = "507f1f77bcf86cd799439014";
const CATEGORY_ID = "507f1f77bcf86cd799439015";
const PLAN_ID = "507f1f77bcf86cd799439016";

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

// Mock authentication for a vendor.
// requireAuth and the subscription controller use different Vendor queries.
function mockVendorAuthentication(t) {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-vendor-001",
    phone_number: "+919876543210",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: USER_ID,
    firebaseUid: "firebase-vendor-001",
    phoneNumber: "+919876543210",
    role: "vendor",
    accountStatus: "active",
  }));

  t.mock.method(Vendor, "findOne", (filter) => {
    const vendor = {
      _id: VENDOR_ID,
      userId: USER_ID,
      categoryIds: [CATEGORY_ID],
      approvalStatus: "approved",
      isActive: true,
      deletedAt: null,
    };

    // requireAuth looks up the vendor using userId.
    if (!filter._id) {
      return Promise.resolve(vendor);
    }

    // The subscription controller verifies vendor ownership.
    return {
      select() {
        return this;
      },

      lean: async () => vendor,
    };
  });
}

// Mock authentication for a customer.
function mockCustomerAuthentication(t) {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-customer-001",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: USER_ID,
    firebaseUid: "firebase-customer-001",
    phoneNumber: "+911234567890",
    role: "customer",
    accountStatus: "active",
  }));

  t.mock.method(Customer, "findOne", async () => ({
    _id: CUSTOMER_ID,
    userId: USER_ID,
  }));
}

// Mock the vendor subscription database query.
function mockSubscriptionQuery(t, subscription) {
  let capturedFilter;

  t.mock.method(VendorSubscription, "findOne", (filter) => {
    capturedFilter = filter;

    return {
      select() {
        return this;
      },

      populate() {
        return this;
      },

      lean: async () => subscription,
    };
  });

  return {
    getFilter: () => capturedFilter,
  };
}

// Mock an active subscription plan lookup.
function mockPlanLookup(t, plan) {
  let capturedFilter;

  t.mock.method(SubscriptionPlan, "findOne", (filter) => {
    capturedFilter = filter;

    return {
      lean: async () => plan,
    };
  });

  return {
    getFilter: () => capturedFilter,
  };
}

// Mock active main-category lookup.
function mockCategoryLookup(t, categories) {
  let capturedFilter;

  t.mock.method(Category, "find", (filter) => {
    capturedFilter = filter;

    return {
      select() {
        return this;
      },

      lean: async () => categories,
    };
  });

  return {
    getFilter: () => capturedFilter,
  };
}

// 1. Unauthenticated GET request.
test("GET /api/vendors/me/subscription returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
    );

    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 2. Customer cannot access vendor subscription.
test("GET /api/vendors/me/subscription returns 403 for a customer", async (t) => {
  mockCustomerAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 3. Vendor with an active subscription.
test("GET /api/vendors/me/subscription returns the vendor's active subscription", async (t) => {
  mockVendorAuthentication(t);

  const subscription = {
    status: "active",
    finalAmount: 5000,
    selectedCategoryIds: [],
    planId: {
      name: "GOLD",
      slug: "gold",
      currency: "INR",
    },
  };

  const database = mockSubscriptionQuery(t, subscription);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.deepEqual(body.data, subscription);

    assert.deepEqual(database.getFilter(), {
      vendorId: VENDOR_ID,
      status: "active",
    });
  } finally {
    await closeServer(server);
  }
});

// 4. Vendor without an active subscription.
test("GET /api/vendors/me/subscription returns null when no active subscription exists", async (t) => {
  mockVendorAuthentication(t);
  mockSubscriptionQuery(t, null);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(body, {
      success: true,
      data: null,
    });
  } finally {
    await closeServer(server);
  }
});

// 5. GET database error.
test("GET /api/vendors/me/subscription returns a safe 500 when database lookup fails", async (t) => {
  mockVendorAuthentication(t);

  t.mock.method(VendorSubscription, "findOne", () => ({
    select() {
      return this;
    },

    populate() {
      return this;
    },

    lean: async () => {
      throw new Error("Sensitive database details");
    },
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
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

// 6. Unauthenticated POST request.
test("POST /api/vendors/me/subscription returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planId: PLAN_ID,
          selectedCategoryIds: [CATEGORY_ID],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 7. Customer cannot create a vendor subscription.
test("POST /api/vendors/me/subscription returns 403 for a customer", async (t) => {
  mockCustomerAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planId: PLAN_ID,
          selectedCategoryIds: [CATEGORY_ID],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 8. Invalid POST request body.
test("POST /api/vendors/me/subscription returns 400 for invalid request data", async (t) => {
  mockVendorAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planId: "invalid-id",
          selectedCategoryIds: [CATEGORY_ID],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.message, "Invalid subscription request.");
  } finally {
    await closeServer(server);
  }
});

// 9. Basic subscription is created as pending with zero price.
test("POST /api/vendors/me/subscription creates a pending BASIC subscription", async (t) => {
  mockVendorAuthentication(t);

  const plan = {
    _id: PLAN_ID,
    name: "BASIC",
    slug: "basic",
    priceAmount: 0,
    currency: "INR",
    isActive: true,
  };

  mockPlanLookup(t, plan);
  mockCategoryLookup(t, [{ _id: CATEGORY_ID }]);

  let capturedSubscription;

  t.mock.method(VendorSubscription, "create", async (data) => {
    capturedSubscription = data;

    return {
      _id: "507f1f77bcf86cd799439017",
      ...data,
    };
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planId: PLAN_ID,
          selectedCategoryIds: [CATEGORY_ID],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.success, true);

    assert.equal(capturedSubscription.vendorId, VENDOR_ID);
    assert.equal(String(capturedSubscription.planId), PLAN_ID);
    assert.deepEqual(
      capturedSubscription.selectedCategoryIds,
      [CATEGORY_ID],
    );

    assert.deepEqual(capturedSubscription.priceBreakdown, [
      {
        categoryId: CATEGORY_ID,
        amount: 0,
        currency: "INR",
      },
    ]);

    assert.equal(capturedSubscription.finalAmount, 0);
    assert.equal(capturedSubscription.status, "pending");
    assert.equal(capturedSubscription.startsAt, undefined);
    assert.equal(capturedSubscription.expiresAt, undefined);
    assert.equal(capturedSubscription.paymentId, undefined);

    assert.equal(body.data.status, "pending");
    assert.equal(body.data.finalAmount, 0);
  } finally {
    await closeServer(server);
  }
});

// 10. Gold and Platinum must not use an assumed pricing formula.
test("POST /api/vendors/me/subscription rejects GOLD purchase until pricing is confirmed", async (t) => {
  mockVendorAuthentication(t);

  mockPlanLookup(t, {
    _id: PLAN_ID,
    name: "GOLD",
    slug: "gold",
    priceAmount: 1000,
    currency: "INR",
    isActive: true,
  });

  mockCategoryLookup(t, [{ _id: CATEGORY_ID }]);

  t.mock.method(VendorSubscription, "create", async () => {
    assert.fail("A paid subscription must not be created with unconfirmed pricing.");
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planId: PLAN_ID,
          selectedCategoryIds: [CATEGORY_ID],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
    assert.match(body.message, /pricing/i);
  } finally {
    await closeServer(server);
  }
});

// 11. Categories must belong to the authenticated vendor.
test("POST /api/vendors/me/subscription rejects a category not owned by the vendor", async (t) => {
  mockVendorAuthentication(t);

  const OTHER_CATEGORY_ID = "507f1f77bcf86cd799439018";

  t.mock.method(SubscriptionPlan, "findOne", () => {
    assert.fail("Plan lookup should not run for an unowned category.");
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planId: PLAN_ID,
          selectedCategoryIds: [OTHER_CATEGORY_ID],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.match(body.message, /categories do not belong/i);
  } finally {
    await closeServer(server);
  }
});

// 12. Inactive or missing plan is rejected.
test("POST /api/vendors/me/subscription returns 404 for an inactive or missing plan", async (t) => {
  mockVendorAuthentication(t);

  mockPlanLookup(t, null);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planId: PLAN_ID,
          selectedCategoryIds: [CATEGORY_ID],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.match(body.message, /plan not found or inactive/i);
  } finally {
    await closeServer(server);
  }
});

// 13. Inactive or non-main category is rejected.
test("POST /api/vendors/me/subscription rejects inactive or non-main categories", async (t) => {
  mockVendorAuthentication(t);

  mockPlanLookup(t, {
    _id: PLAN_ID,
    name: "BASIC",
    slug: "basic",
    priceAmount: 0,
    currency: "INR",
    isActive: true,
  });

  mockCategoryLookup(t, []);

  t.mock.method(VendorSubscription, "create", async () => {
    assert.fail("An invalid category must not create a subscription.");
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendors/me/subscription`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planId: PLAN_ID,
          selectedCategoryIds: [CATEGORY_ID],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.match(body.message, /invalid or inactive/i);
  } finally {
    await closeServer(server);
  }
});
