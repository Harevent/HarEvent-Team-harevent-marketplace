
const process = require("node:process");
const mongoose = require("mongoose");

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/harevent_test";
process.env.FIREBASE_PROJECT_ID = "harevent-test";
process.env.CLIENT_URL = "http://localhost:5173";

const test = require("node:test");
const assert = require("node:assert/strict");

const { firebaseAuth } = require("../config/firebase");

const User = require("../models/User");
const Admin = require("../models/Admin");
const Enquiry = require("../models/Enquiry");
const LeadAssignment = require("../models/LeadAssignment");
const Vendor = require("../models/Vendor");
const EventType = require("../models/EventType");

const app = require("../app");

const adminUserId = "507f1f77bcf86cd799439012";
const leadId = "507f1f77bcf86cd799439014";
const eventTypeId = "507f1f77bcf86cd799439015";
const categoryId = "507f1f77bcf86cd799439016";
const vendorId = "507f1f77bcf86cd799439017";
const vendorId2 = "507f1f77bcf86cd799439018";
const assignmentId = "507f1f77bcf86cd799439019";

const validToken = {
  Authorization: "Bearer valid-test-token",
};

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

function mockAuthentication(t) {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-admin-assignment-test",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: adminUserId,
    firebaseUid: "firebase-admin-assignment-test",
    phoneNumber: "+911234567890",
    role: "admin",
    accountStatus: "active",
  }));

  t.mock.method(Admin, "findOne", async () => ({
    _id: adminUserId,
    userId: adminUserId,
    adminType: "admin",
department: "lead_manager",
  }));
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
    session() {
      return this;
    },
    lean: async () => result,
  };
}

function mockAssignmentSession(t) {
  t.mock.method(mongoose, "startSession", async () => ({
    withTransaction: async (callback) => callback(),
    endSession: async () => {},
  }));
}

function mockEligibleEnquiryAndVendors(t) {
  const enquiry = {
    _id: leadId,
    eventTypeId,
    requiredServices: [],
    status: "pending",
  };

  const eventType = {
    _id: eventTypeId,
    vendorCategoryIds: [categoryId],
  };

  const vendors = [
    {
      _id: vendorId,
      businessName: "Test Vendor",
      approvalStatus: "approved",
      isActive: true,
      deletedAt: null,
      eventTypeIds: [eventTypeId],
      categoryIds: [categoryId],
      selectedCategories: [],
    },
    {
      _id: vendorId2,
      businessName: "Second Test Vendor",
      approvalStatus: "approved",
      isActive: true,
      deletedAt: null,
      eventTypeIds: [eventTypeId],
      categoryIds: [categoryId],
      selectedCategories: [],
    },
  ];

  t.mock.method(Enquiry, "findById", () => createQuery(enquiry));
  t.mock.method(EventType, "findOne", () => createQuery(eventType));

 t.mock.method(Vendor, "find", (filter) => {
  const requestedIds = filter._id.$in.map(String);

  const matchingVendors = vendors.filter(
    (vendor) =>
      requestedIds.includes(String(vendor._id)) &&
      vendor.isSuspended !== true,
  );

  return createQuery(matchingVendors);
});

  return { enquiry, eventType, vendors };
}

// 1. Unauthenticated users cannot assign a lead.
test("POST /api/admin/leads/:id/assign returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/assign`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorId }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 2. Admin can assign one eligible vendor.
test("POST /api/admin/leads/:id/assign assigns a vendor successfully", async (t) => {
  mockAuthentication(t);
  mockAssignmentSession(t);
  mockEligibleEnquiryAndVendors(t);

  let insertedAssignments;

  t.mock.method(LeadAssignment, "find", () => createQuery([]));

  t.mock.method(LeadAssignment, "insertMany", async (documents) => {
    insertedAssignments = documents;

    return documents.map((document) => ({
      _id: assignmentId,
      ...document,
    }));
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/assign`,
      {
        method: "POST",
        headers: {
          ...validToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vendorId,
          notes: "Please contact this customer.",
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.count, 1);
    assert.equal(insertedAssignments.length, 1);
    assert.equal(String(insertedAssignments[0].vendorId), vendorId);
    assert.equal(insertedAssignments[0].notes, "Please contact this customer.");
    assert.equal("status" in insertedAssignments[0], false);
    assert.equal("status" in body.data[0], false);
  } finally {
    await closeServer(server);
  }
});

// 3. Admin can assign multiple eligible vendors.
test("POST /api/admin/leads/:id/bulk-assign assigns multiple vendors", async (t) => {
  mockAuthentication(t);
  mockAssignmentSession(t);
  mockEligibleEnquiryAndVendors(t);

  let insertedAssignments;

  t.mock.method(LeadAssignment, "find", () => createQuery([]));

  t.mock.method(LeadAssignment, "insertMany", async (documents) => {
    insertedAssignments = documents;

    return documents.map((document) => ({
      _id: assignmentId,
      ...document,
    }));
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/bulk-assign`,
      {
        method: "POST",
        headers: {
          ...validToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vendorIds: [vendorId, vendorId2],
          notes: "Bulk assignment test.",
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.count, 2);
    assert.equal(body.data.length, 2);
    assert.equal(insertedAssignments.length, 2);

    for (const assignment of body.data) {
      assert.equal("status" in assignment, false);
    }
  } finally {
    await closeServer(server);
  }
});

// 4. Admin cannot assign a suspended vendor.
test("POST /api/admin/leads/:id/assign rejects a suspended vendor", async (t) => {
  mockAuthentication(t);

  const { vendors } = mockEligibleEnquiryAndVendors(t);
  vendors[0].isSuspended = true;

  let insertCalled = false;

  t.mock.method(LeadAssignment, "insertMany", async () => {
    insertCalled = true;
    return [];
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/assign`,
      {
        method: "POST",
        headers: {
          ...validToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ vendorId }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(insertCalled, false);
  } finally {
    await closeServer(server);
  }
});

// 5. Bulk assignment rejects the request if any vendor is suspended.
test("POST /api/admin/leads/:id/bulk-assign rejects suspended vendors", async (t) => {
  mockAuthentication(t);

  const { vendors } = mockEligibleEnquiryAndVendors(t);
  vendors[0].isSuspended = true;

  let insertCalled = false;

  t.mock.method(LeadAssignment, "insertMany", async () => {
    insertCalled = true;
    return [];
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/bulk-assign`,
      {
        method: "POST",
        headers: {
          ...validToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vendorIds: [vendorId, vendorId2],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(insertCalled, false);
  } finally {
    await closeServer(server);
  }
});

// 4. Invalid vendor ID is rejected.
test("POST /api/admin/leads/:id/assign returns 400 for an invalid vendor ID", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/assign`,
      {
        method: "POST",
        headers: {
          ...validToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ vendorId: "invalid-id" }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 5. Duplicate vendor IDs in a bulk request are rejected.
test("POST /api/admin/leads/:id/bulk-assign rejects duplicate vendor IDs", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/bulk-assign`,
      {
        method: "POST",
        headers: {
          ...validToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vendorIds: [vendorId, vendorId],
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.match(body.message, /Duplicate vendor IDs/);
  } finally {
    await closeServer(server);
  }
});

// 6. Already assigned vendors cannot be assigned again.
test("POST /api/admin/leads/:id/assign returns 409 for an existing assignment", async (t) => {
  mockAuthentication(t);
  mockAssignmentSession(t);
  mockEligibleEnquiryAndVendors(t);

  t.mock.method(LeadAssignment, "find", () =>
    createQuery([{ vendorId }]),
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/assign`,
      {
        method: "POST",
        headers: {
          ...validToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ vendorId }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
    assert.deepEqual(body.duplicateVendorIds, [vendorId]);
  } finally {
    await closeServer(server);
  }
});

// 7. Cancelled enquiries cannot be assigned.
test("POST /api/admin/leads/:id/assign rejects cancelled enquiries", async (t) => {
  mockAuthentication(t);

  t.mock.method(
    Enquiry,
    "findById",
    () => createQuery({ _id: leadId, status: "cancelled" }),
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/assign`,
      {
        method: "POST",
        headers: {
          ...validToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ vendorId }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 8. Missing lead returns 404.
test("POST /api/admin/leads/:id/assign returns 404 for a missing lead", async (t) => {
  mockAuthentication(t);

  t.mock.method(Enquiry, "findById", () => createQuery(null));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/assign`,
      {
        method: "POST",
        headers: {
          ...validToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ vendorId }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 9. Admin can view assignment history without assignment status.
test("GET /api/admin/leads/:id/assignments returns assignment history without status", async (t) => {
  mockAuthentication(t);

  const assignment = {
    _id: assignmentId,
    enquiryId: leadId,
    vendorId: {
      _id: vendorId,
      businessName: "Test Vendor",
    },
  };

  t.mock.method(Enquiry, "exists", async () => ({ _id: leadId }));
  t.mock.method(LeadAssignment, "find", () =>
    createQuery([assignment]),
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/assignments`,
      { headers: validToken },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 1);
    assert.equal("status" in body.data[0], false);
  } finally {
    await closeServer(server);
  }
});

// 10. Invalid lead ID is rejected by assignment history.
test("GET /api/admin/leads/:id/assignments returns 400 for an invalid lead ID", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/invalid-id/assignments`,
      { headers: validToken },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 11. Missing lead returns 404 from assignment history.
test("GET /api/admin/leads/:id/assignments returns 404 for a missing lead", async (t) => {
  mockAuthentication(t);

  t.mock.method(Enquiry, "exists", async () => null);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}/assignments`,
      { headers: validToken },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});
