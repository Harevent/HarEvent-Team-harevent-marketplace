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
const VendorSubscription = require("../models/VendorSubscription");

const app = require("../app");

const adminUserId = "507f1f77bcf86cd799439012";
const adminId = "507f1f77bcf86cd799439013";
const vendorId = "507f1f77bcf86cd799439021";
const subscriptionId = "507f1f77bcf86cd799439031";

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
    uid: "firebase-admin-subscription-test",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: adminUserId,
    firebaseUid: "firebase-admin-subscription-test",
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

function createQuery(result) {
  return {
    select() {
      return this;
    },
    populate() {
      return this;
    },
    sort() {
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    lean: async () => result,
  };
}

// 1. Unauthenticated users cannot view subscriptions.
test("GET /api/admin/subscriptions returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/subscriptions`);
    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 2. Customers cannot access admin subscriptions.
test("GET /api/admin/subscriptions returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/subscriptions`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 3. Vendors cannot access admin subscriptions.
test("GET /api/admin/subscriptions returns 403 for a vendor", async (t) => {
  mockAuthentication(t, "vendor");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/subscriptions`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 4. Admin can list vendor subscriptions.
test("GET /api/admin/subscriptions allows an admin to list subscriptions", async (t) => {
  mockAuthentication(t);

  const subscription = {
    _id: subscriptionId,
    vendorId,
    status: "active",
    finalAmount: 5000,
  };

  t.mock.method(VendorSubscription, "find", () =>
    createQuery([subscription]),
  );

  t.mock.method(VendorSubscription, "countDocuments", async () => 1);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/subscriptions`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 1);
    assert.equal(body.total, 1);
    assert.equal(body.data[0]._id, subscriptionId);
    assert.equal(body.data[0].status, "active");
  } finally {
    await closeServer(server);
  }
});

// 5. Super admin can list vendor subscriptions.
test("GET /api/admin/subscriptions allows a super_admin to list subscriptions", async (t) => {
  mockAuthentication(t, "admin", "super_admin");

  t.mock.method(VendorSubscription, "find", () =>
    createQuery([]),
  );

  t.mock.method(VendorSubscription, "countDocuments", async () => 0);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/subscriptions`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.total, 0);
    assert.deepEqual(body.data, []);
  } finally {
    await closeServer(server);
  }
});

// 6. Admin can filter subscriptions by status and paginate.
test("GET /api/admin/subscriptions supports status filtering and pagination", async (t) => {
  mockAuthentication(t);

  let capturedFilter;
  let capturedSkip;
  let capturedLimit;

  const subscription = {
    _id: subscriptionId,
    status: "pending",
  };

  t.mock.method(VendorSubscription, "find", (filter) => {
    capturedFilter = filter;

    const query = createQuery([subscription]);

    query.skip = function (value) {
      capturedSkip = value;
      return this;
    };

    query.limit = function (value) {
      capturedLimit = value;
      return this;
    };

    return query;
  });

  t.mock.method(VendorSubscription, "countDocuments", async (filter) => {
    assert.deepEqual(filter, { status: "pending" });
    return 21;
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/subscriptions?status=pending&page=2&limit=10`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.deepEqual(capturedFilter, { status: "pending" });
    assert.equal(capturedSkip, 10);
    assert.equal(capturedLimit, 10);
    assert.equal(body.page, 2);
    assert.equal(body.limit, 10);
    assert.equal(body.total, 21);
    assert.equal(body.totalPages, 3);
  } finally {
    await closeServer(server);
  }
});

// 7. Invalid status and pagination parameters are rejected.
test("GET /api/admin/subscriptions returns 400 for invalid query parameters", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const invalidQueries = [
      "?status=unknown",
      "?page=0",
      "?page=abc",
      "?limit=0",
      "?limit=51",
    ];

    for (const query of invalidQueries) {
      const response = await fetch(
        `${baseUrl}/api/admin/subscriptions${query}`,
        {
          headers: {
            Authorization: "Bearer valid-test-token",
          },
        },
      );

      const body = await response.json();

      assert.equal(response.status, 400, query);
      assert.equal(body.success, false, query);
    }
  } finally {
    await closeServer(server);
  }
});

// 8. Database errors are forwarded to the central error handler.
test("GET /api/admin/subscriptions returns a safe 500 when database lookup fails", async (t) => {
  mockAuthentication(t);

  t.mock.method(VendorSubscription, "find", () => ({
    select() {
      return this;
    },
    populate() {
      return this;
    },
    sort() {
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    lean: async () => {
      throw new Error("Sensitive database details");
    },
  }));

  t.mock.method(VendorSubscription, "countDocuments", async () => 0);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/subscriptions`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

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

// 9. Admin can update a subscription's status and dates.
test("PATCH /api/admin/subscriptions/:id/status updates subscription status and dates", async (t) => {
  mockAuthentication(t);

  const startsAt = "2026-12-01T00:00:00.000Z";
  const expiresAt = "2027-12-01T00:00:00.000Z";

  const updatedSubscription = {
    _id: subscriptionId,
    vendorId,
    status: "active",
    startsAt: new Date(startsAt),
    expiresAt: new Date(expiresAt),
  };

  t.mock.method(
    VendorSubscription,
    "findByIdAndUpdate",
    async (id, update, options) => {
      assert.equal(id, subscriptionId);
      assert.equal(update.$set.status, "active");
      assert.equal(
        update.$set.startsAt.toISOString(),
        startsAt,
      );
      assert.equal(
        update.$set.expiresAt.toISOString(),
        expiresAt,
      );
      assert.equal(options.new, true);
      assert.equal(options.runValidators, true);

      return updatedSubscription;
    },
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/subscriptions/${subscriptionId}/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "active",
          startsAt,
          expiresAt,
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(
      body.message,
      "Subscription status updated successfully.",
    );
    assert.equal(body.data.status, "active");
  } finally {
    await closeServer(server);
  }
});

// 10. Invalid subscription IDs are rejected.
test("PATCH /api/admin/subscriptions/:id/status returns 400 for an invalid ID", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/subscriptions/invalid-id/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "active",
          startsAt: "2026-12-01T00:00:00.000Z",
          expiresAt: "2027-12-01T00:00:00.000Z",
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.message, "Invalid subscription ID.");
  } finally {
    await closeServer(server);
  }
});

// 11. Invalid status and dates are rejected.
test("PATCH /api/admin/subscriptions/:id/status returns 400 for invalid request data", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const invalidBodies = [
      {
        status: "suspended",
        startsAt: "2026-12-01T00:00:00.000Z",
        expiresAt: "2027-12-01T00:00:00.000Z",
      },
      {
        status: "active",
        startsAt: "2027-12-01T00:00:00.000Z",
        expiresAt: "2026-12-01T00:00:00.000Z",
      },
      {
        status: "active",
        startsAt: "invalid-date",
        expiresAt: "2027-12-01T00:00:00.000Z",
      },
      {
        status: "active",
        startsAt: "2026-12-01T00:00:00.000Z",
        expiresAt: "2027-12-01T00:00:00.000Z",
        paymentId: "untrusted-payment-id",
      },
    ];

    for (const requestBody of invalidBodies) {
      const response = await fetch(
        `${baseUrl}/api/admin/subscriptions/${subscriptionId}/status`,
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

// 12. A missing subscription returns 404.
test("PATCH /api/admin/subscriptions/:id/status returns 404 when subscription does not exist", async (t) => {
  mockAuthentication(t);

  t.mock.method(
    VendorSubscription,
    "findByIdAndUpdate",
    async () => null,
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/subscriptions/${subscriptionId}/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "expired",
          startsAt: "2026-12-01T00:00:00.000Z",
          expiresAt: "2027-12-01T00:00:00.000Z",
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.message, "Subscription not found.");
  } finally {
    await closeServer(server);
  }
});

// 13. Duplicate active subscriptions return 409.
test("PATCH /api/admin/subscriptions/:id/status returns 409 when vendor already has an active subscription", async (t) => {
  mockAuthentication(t);

  t.mock.method(
    VendorSubscription,
    "findByIdAndUpdate",
    async () => {
      const error = new Error("Duplicate active subscription");
      error.code = 11000;
      throw error;
    },
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/subscriptions/${subscriptionId}/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "active",
          startsAt: "2026-12-01T00:00:00.000Z",
          expiresAt: "2027-12-01T00:00:00.000Z",
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
    assert.equal(
      body.message,
      "This vendor already has an active subscription.",
    );
  } finally {
    await closeServer(server);
  }
});
