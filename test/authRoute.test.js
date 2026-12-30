
process.env.NODE_ENV = "test";
process.env.MONGODB_URI =
  "mongodb://127.0.0.1:27017/harevent_test";
process.env.FIREBASE_PROJECT_ID = "harevent-test";
process.env.CLIENT_URL = "http://localhost:5173";

const test = require("node:test");
const assert = require("node:assert/strict");

const app = require("../app");
const User = require("../models/User");
const { firebaseAuth } = require("../config/firebase");

async function withServer(callback) {
  const server = app.listen(0);

  try {
    const address = server.address();
    await callback(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
}

function mockFirebaseToken(t, uid = "firebase-test-uid") {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid,
    phone_number: "+911234567890",
  }));
}

function mockUserLookup(t, user) {
  return t.mock.method(User, "findOne", () => ({
    select: async (fields) => {
      assert.equal(fields, "_id role accountStatus");
      return user;
    },
  }));
}

test("POST /api/auth/verify returns registered Customer details", async (t) => {
  mockFirebaseToken(t);

  const user = {
    _id: "customer-user-id",
    role: "customer",
    accountStatus: "active",
  };

  const lookup = mockUserLookup(t, user);

  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth/verify`, {
      method: "POST",
      headers: {
        Authorization: "Bearer valid-customer-token",
      },
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      isRegistered: true,
      requiresRegistration: false,
      user: {
        userId: "customer-user-id",
        role: "customer",
        accountStatus: "active",
      },
    });
  });

  assert.equal(lookup.mock.calls.length, 1);
  assert.deepEqual(lookup.mock.calls[0].arguments[0], {
    firebaseUid: "firebase-test-uid",
  });
});

test("POST /api/auth/verify returns registered Vendor details", async (t) => {
  mockFirebaseToken(t, "firebase-vendor-uid");

  const user = {
    _id: "vendor-user-id",
    role: "vendor",
    accountStatus: "active",
  };

  mockUserLookup(t, user);

  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth/verify`, {
      method: "POST",
      headers: {
        Authorization: "Bearer valid-vendor-token",
      },
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      isRegistered: true,
      requiresRegistration: false,
      user: {
        userId: "vendor-user-id",
        role: "vendor",
        accountStatus: "active",
      },
    });
  });
});

test("POST /api/auth/verify returns registration required for an unregistered user", async (t) => {
  mockFirebaseToken(t, "firebase-unregistered-uid");

  const lookup = mockUserLookup(t, null);

  const createSpy = t.mock.method(User, "create", async () => {
    throw new Error("User creation should not happen during verification");
  });

  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth/verify`, {
      method: "POST",
      headers: {
        Authorization: "Bearer valid-unregistered-token",
      },
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      isRegistered: false,
      requiresRegistration: true,
    });
  });

  assert.equal(lookup.mock.calls.length, 1);
  assert.equal(createSpy.mock.calls.length, 0);
});

test("POST /api/auth/verify rejects an invalid Firebase token", async (t) => {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => {
    throw Object.assign(new Error("Invalid Firebase token"), {
      code: "auth/invalid-id-token",
    });
  });

  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth/verify`, {
      method: "POST",
      headers: {
        Authorization: "Bearer invalid-token",
      },
    });

    assert.equal(response.status, 401);
  });
});

test("POST /api/auth/verify returns 500 when the database lookup fails", async (t) => {
  mockFirebaseToken(t);

  t.mock.method(User, "findOne", () => ({
    select: async () => {
      throw new Error("Database connection failure");
    },
  }));

  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth/verify`, {
      method: "POST",
      headers: {
        Authorization: "Bearer valid-token",
      },
    });

    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), {
      success: false,
      message: "Internal server error",
    });
  });
});
