
const process = require("node:process");

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/harevent_test";
process.env.FIREBASE_PROJECT_ID = "harevent-test";
process.env.CLIENT_URL = "http://localhost:5173";

const test = require("node:test");
const assert = require("node:assert/strict");

const { firebaseAuth } = require("../config/firebase");
const User = require("../models/User");
const Vendor = require("../models/Vendor");
const LeadAssignment = require("../models/LeadAssignment");
const app = require("../app");

const userId = "507f1f77bcf86cd799439012";
const vendorId = "507f1f77bcf86cd799439021";
const enquiryId = "507f1f77bcf86cd799439031";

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

function mockVendorAuthentication(t) {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-vendor-assignment-test",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: userId,
    firebaseUid: "firebase-vendor-assignment-test",
    phoneNumber: "+911234567890",
    role: "vendor",
    accountStatus: "active",
  }));

  t.mock.method(Vendor, "findOne", async () => ({
    _id: vendorId,
    userId,
    approvalStatus: "approved",
    isActive: true,
    deletedAt: null,
  }));
}

function createQuery(result) {
  return {
    populate() {
      return this;
    },
    sort() {
      return this;
    },
    lean: async () => result,
  };
}

// 1. Vendor can list assigned enquiries.
test("GET /api/vendor/enquiries/assigned lists the vendor's assignments", async (t) => {
  mockVendorAuthentication(t);

  const assignments = [
    {
      _id: "507f1f77bcf86cd799439041",
      enquiryId: {
        _id: enquiryId,
        message: "Wedding enquiry",
      },
      vendorId,
      notes: "",
    },
  ];

  let capturedFilter;

  t.mock.method(LeadAssignment, "find", (filter) => {
    capturedFilter = filter;
    return createQuery(assignments);
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendor/enquiries/assigned`,
      {
        headers: { Authorization: "Bearer valid-test-token" },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 1);
    assert.equal(String(capturedFilter.vendorId), vendorId);
    assert.equal(body.data[0].notes, "");
    assert.equal("status" in body.data[0], false);
  } finally {
    await closeServer(server);
  }
});

// 2. Vendor can view their own assignment.
test("GET /api/vendor/enquiries/:id/assignment returns the vendor's assignment", async (t) => {
  mockVendorAuthentication(t);

  const assignment = {
    enquiryId: {
      _id: enquiryId,
      message: "Wedding enquiry",
    },
    vendorId,
    notes: "",
  };

  let capturedFilter;

  t.mock.method(LeadAssignment, "findOne", (filter) => {
    capturedFilter = filter;
    return createQuery(assignment);
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendor/enquiries/${enquiryId}/assignment`,
      {
        headers: { Authorization: "Bearer valid-test-token" },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.notes, "");
    assert.equal("status" in body.data, false);
    assert.equal(String(capturedFilter.enquiryId), enquiryId);
    assert.equal(String(capturedFilter.vendorId), vendorId);
  } finally {
    await closeServer(server);
  }
});

// 3. Vendor cannot view another vendor's assignment.
test("GET /api/vendor/enquiries/:id/assignment returns 404 for another vendor's assignment", async (t) => {
  mockVendorAuthentication(t);

  t.mock.method(LeadAssignment, "findOne", () => createQuery(null));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendor/enquiries/${enquiryId}/assignment`,
      {
        headers: { Authorization: "Bearer valid-test-token" },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 4. Lead Management assignment-status endpoint is no longer available.
test("PATCH /api/vendor/enquiries/:id/assignment-status is not available", async (t) => {
  mockVendorAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/vendor/enquiries/${enquiryId}/assignment-status`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "contacted" }),
      },
    );

    assert.equal(response.status, 404);
  } finally {
    await closeServer(server);
  }
});
