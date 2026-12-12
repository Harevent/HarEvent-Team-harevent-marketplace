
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
const VendorBooking = require("../models/VendorBooking");

const app = require("../app");

const userId = "507f1f77bcf86cd799439012";
const vendorId = "507f1f77bcf86cd799439021";
const bookingId = "507f1f77bcf86cd799439031";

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

function mockVendorAuthentication(t, role = "vendor", approvalStatus = "approved") {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-vendor-booking-test",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: userId,
    firebaseUid: "firebase-vendor-booking-test",
    phoneNumber: "+911234567890",
    role,
    accountStatus: "active",
  }));

  if (role === "vendor") {
    t.mock.method(Vendor, "findOne", async () => ({
      _id: vendorId,
      userId,
      approvalStatus,
      isActive: true,
      deletedAt: null,
    }));
  }

  if (role === "customer") {
    t.mock.method(Customer, "findOne", async () => ({
      _id: vendorId,
      userId,
    }));
  }
}

function createQuery(result) {
  return {
    sort() {
      return this;
    },
    lean: async () => result,
  };
}

// 1. Unauthenticated users cannot add booked dates.
test("POST /api/vendor/bookings returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookedDate: "2026-12-20" }),
    });

    assert.equal(response.status, 401);
  } finally {
    await closeServer(server);
  }
});

// 2. Customers cannot access vendor bookings.
test("GET /api/vendor/bookings returns 403 for a customer", async (t) => {
  mockVendorAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/bookings`, {
      headers: { Authorization: "Bearer valid-test-token" },
    });

    assert.equal(response.status, 403);
  } finally {
    await closeServer(server);
  }
});

// 3. Pending vendors cannot access booking endpoints.
test("POST /api/vendor/bookings returns 403 for a pending vendor", async (t) => {
  mockVendorAuthentication(t, "vendor", "pending");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/bookings`, {
      method: "POST",
      headers: {
        Authorization: "Bearer valid-test-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ bookedDate: "2026-12-20" }),
    });

    assert.equal(response.status, 403);
  } finally {
    await closeServer(server);
  }
});

// 4. Approved vendors can add a booked date.
test("POST /api/vendor/bookings allows an approved vendor to add a booked date", async (t) => {
  mockVendorAuthentication(t);

  const booking = {
    _id: bookingId,
    vendorId,
    bookedDate: new Date("2026-12-20T00:00:00.000Z"),
  };

  let capturedData;

  t.mock.method(VendorBooking, "create", async (data) => {
    capturedData = data;
    return booking;
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/bookings`, {
      method: "POST",
      headers: {
        Authorization: "Bearer valid-test-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ bookedDate: "2026-12-20" }),
    });

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data._id, bookingId);
    assert.equal(String(capturedData.vendorId), vendorId);
    assert.equal(
      capturedData.bookedDate.toISOString(),
      "2026-12-20T00:00:00.000Z",
    );
  } finally {
    await closeServer(server);
  }
});

// 5. Duplicate booked dates return 409.
test("POST /api/vendor/bookings returns 409 for a duplicate booked date", async (t) => {
  mockVendorAuthentication(t);

  t.mock.method(VendorBooking, "create", async () => {
    const error = new Error("Duplicate key");
    error.code = 11000;
    throw error;
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/bookings`, {
      method: "POST",
      headers: {
        Authorization: "Bearer valid-test-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ bookedDate: "2026-12-20" }),
    });

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 6. Vendors can retrieve only their own booked dates.
test("GET /api/vendor/bookings returns only the authenticated vendor's bookings", async (t) => {
  mockVendorAuthentication(t);

  const bookings = [
    {
      _id: bookingId,
      vendorId,
      bookedDate: new Date("2026-12-20T00:00:00.000Z"),
    },
  ];

  let capturedFilter;

  t.mock.method(VendorBooking, "find", (filter) => {
    capturedFilter = filter;
    return createQuery(bookings);
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/bookings`, {
      headers: { Authorization: "Bearer valid-test-token" },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 1);
    assert.equal(body.data[0]._id, bookingId);
    assert.equal(String(capturedFilter.vendorId), vendorId);
  } finally {
    await closeServer(server);
  }
});


// 7. Approved vendor can delete their own blocked date.
test("DELETE /api/vendor/bookings/:id removes the vendor's own blocked date", async (t) => {
  mockVendorAuthentication(t);

  let capturedFilter;

  const deletedBooking = {
    _id: bookingId,
    vendorId,
    bookedDate: new Date("2026-12-20T00:00:00.000Z"),
  };

  t.mock.method(VendorBooking, "findOneAndDelete", async (filter) => {
    capturedFilter = filter;
    return deletedBooking;
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendor/bookings/${bookingId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.message, "Blocked date removed successfully.");

    assert.deepEqual(capturedFilter, {
      _id: bookingId,
      vendorId,
    });
  } finally {
    await closeServer(server);
  }
});

// 8. Invalid MongoDB ID is rejected.
test("DELETE /api/vendor/bookings/:id returns 400 for an invalid ID", async (t) => {
  mockVendorAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendor/bookings/invalid-id`,
      {
        method: "DELETE",
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.message, "Invalid blocked date ID.");
  } finally {
    await closeServer(server);
  }
});

// 9. Vendor cannot delete another vendor's blocked date.
test("DELETE /api/vendor/bookings/:id returns 404 for another vendor's date", async (t) => {
  mockVendorAuthentication(t);

  let capturedFilter;

  t.mock.method(VendorBooking, "findOneAndDelete", async (filter) => {
    capturedFilter = filter;
    return null;
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendor/bookings/${bookingId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.message, "Blocked date not found.");

    assert.deepEqual(capturedFilter, {
      _id: bookingId,
      vendorId,
    });
  } finally {
    await closeServer(server);
  }
});
