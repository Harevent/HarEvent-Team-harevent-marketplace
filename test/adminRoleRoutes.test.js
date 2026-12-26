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
const app = require("../app");

const actorUserId = "507f1f77bcf86cd799439012";
const targetUserId = "507f1f77bcf86cd799439022";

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

function mockAuthentication(t, adminType = "super_admin") {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-admin-role-test",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async (filter) => {
    if (filter.firebaseUid) {
      return {
        _id: actorUserId,
        firebaseUid: "firebase-admin-role-test",
        phoneNumber: "+911234567890",
        role: "admin",
        accountStatus: "active",
      };
    }

    if (filter._id) {
      return {
        _id: targetUserId,
        role: "admin",
        accountStatus: "active",
      };
    }

    return null;
  });

  t.mock.method(Admin, "findOne", async () => ({
    _id: "507f1f77bcf86cd799439013",
    userId: actorUserId,
    adminType,
  }));
}

test("PATCH /api/admin/roles/:userId returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/roles/${targetUserId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminType: "customer_manager" }),
      }
    );

    assert.equal(response.status, 401);
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/roles/:userId denies a normal admin", async (t) => {
  mockAuthentication(t, "admin");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/roles/${targetUserId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminType: "customer_manager" }),
      }
    );

    assert.equal(response.status, 403);
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/roles/:userId allows Super Admin to assign customer_manager", async (t) => {
  mockAuthentication(t);

  let capturedFilter;
  let capturedUpdate;

  t.mock.method(Admin, "findOneAndUpdate", async (filter, update) => {
    capturedFilter = filter;
    capturedUpdate = update;

return {
  userId: targetUserId,
  adminType: "admin",
  department: "customer_manager",
  permissions: [],
  provisionedBy: actorUserId,
};
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/roles/${targetUserId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
       body: JSON.stringify({ department: "customer_manager" }),
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
assert.equal(body.data.adminType, "admin");
assert.equal(body.data.department, "customer_manager");
assert.equal(body.data.provisionedBy, actorUserId);

assert.deepEqual(capturedFilter, {
  userId: targetUserId,
  adminType: "admin",
  department: null,
});

assert.deepEqual(capturedUpdate, {
  $set: {
    department: "customer_manager",
    provisionedBy: actorUserId,
  },
});
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/roles/:userId rejects super_admin promotion requests", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/roles/${targetUserId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminType: "super_admin" }),
      }
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/roles/:userId rejects invalid user IDs", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/roles/not-an-object-id`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminType: "customer_manager" }),
      }
    );

    assert.equal(response.status, 400);
  } finally {
    await closeServer(server);
  }
});