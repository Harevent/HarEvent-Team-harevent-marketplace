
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
const Enquiry = require("../models/Enquiry");
const LeadAssignment = require("../models/LeadAssignment");

const app = require("../app");

const adminUserId = "507f1f77bcf86cd799439012";
const adminId = "507f1f77bcf86cd799439013";
const leadId = "507f1f77bcf86cd799439014";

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

function mockAuthentication(t, role = "admin") {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-admin-lead-test",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: adminUserId,
    firebaseUid: "firebase-admin-lead-test",
    phoneNumber: "+911234567890",
    role,
    accountStatus: "active",
  }));

  if (role === "admin") {
    t.mock.method(Admin, "findOne", async () => ({
      _id: adminId,
      userId: adminUserId,
adminType: "admin",
department: "lead_manager",    }));
  }

  if (role === "customer") {
    t.mock.method(Customer, "findOne", async () => ({
      _id: adminId,
      userId: adminUserId,
    }));
  }

  if (role === "vendor") {
    t.mock.method(Vendor, "findOne", async () => ({
      _id: adminId,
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

// 1. Unauthenticated users cannot access the lead dashboard.
test("GET /api/admin/leads/dashboard returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/leads/dashboard`);
    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 2. Customers cannot access Admin Lead Management.
test("GET /api/admin/leads returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/leads`, {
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

// 3. Vendors cannot access Admin Lead Management.
test("GET /api/admin/leads returns 403 for a vendor", async (t) => {
  mockAuthentication(t, "vendor");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/leads`, {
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

// 4. Admin can access the dashboard statistics.
test("GET /api/admin/leads/dashboard returns lead and assignment statistics", async (t) => {
  mockAuthentication(t);

  t.mock.method(Enquiry, "countDocuments", async (filter) => {
    if (!filter || Object.keys(filter).length === 0) return 5;

    return {
      pending: 2,
      viewed: 1,
      accepted: 1,
      rejected: 1,
      cancelled: 0,
    }[filter.status] ?? 0;
  });

  t.mock.method(LeadAssignment, "aggregate", async () => [
    { _id: "assigned", count: 3 },
    { _id: "contacted", count: 2 },
    { _id: "converted", count: 1 },
  ]);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/leads/dashboard`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.totalLeads, 5);
    assert.equal(body.data.enquiryStatus.pending, 2);
    assert.equal(body.data.enquiryStatus.viewed, 1);
    assert.equal(body.data.totalAssignments, 6);
    assert.equal(body.data.assignmentsByStatus.assigned, 3);
    assert.equal(body.data.assignmentsByStatus.contacted, 2);
    assert.equal(body.data.assignmentsByStatus.converted, 1);
  } finally {
    await closeServer(server);
  }
});

// 5. Admin can list leads.
test("GET /api/admin/leads returns paginated leads with assignments", async (t) => {
  mockAuthentication(t);

  const lead = {
    _id: leadId,
    customerNameSnapshot: "Test Customer",
    customerPhoneSnapshot: "+911234567890",
    status: "pending",
    eventLocation: "Mumbai",
    assignments: [],
  };

  t.mock.method(Enquiry, "find", () => createQuery([lead]));
  t.mock.method(Enquiry, "countDocuments", async () => 1);
  t.mock.method(LeadAssignment, "find", () => createQuery([]));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/leads`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 1);
    assert.equal(body.total, 1);
    assert.equal(body.page, 1);
    assert.equal(body.limit, 10);
    assert.equal(body.data.length, 1);
    assert.equal(body.data[0].customerNameSnapshot, "Test Customer");
    assert.deepEqual(body.data[0].assignments, []);
  } finally {
    await closeServer(server);
  }
});

// 6. Invalid enquiry status is rejected.
test("GET /api/admin/leads returns 400 for an invalid status", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads?status=invalid`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 7. Invalid pagination is rejected.
test("GET /api/admin/leads returns 400 for an invalid limit", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads?limit=100`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 8. Invalid lead ID is rejected.
test("GET /api/admin/leads/:id returns 400 for an invalid ID", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/invalid-id`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 9. Missing lead returns 404.
test("GET /api/admin/leads/:id returns 404 when the lead does not exist", async (t) => {
  mockAuthentication(t);

  t.mock.method(Enquiry, "findById", () => createQuery(null));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 10. Admin can view a lead and its assignment records.
test("GET /api/admin/leads/:id returns lead details and assignments", async (t) => {
  mockAuthentication(t);

  const lead = {
    _id: leadId,
    customerNameSnapshot: "Test Customer",
    status: "pending",
    eventLocation: "Mumbai",
  };

  const assignment = {
    _id: "507f1f77bcf86cd799439015",
    enquiryId: leadId,
    status: "assigned",
  };

  t.mock.method(Enquiry, "findById", () => createQuery(lead));
  t.mock.method(LeadAssignment, "find", () => createQuery([assignment]));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads/${leadId}`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.customerNameSnapshot, "Test Customer");
    assert.equal(body.data.assignments.length, 1);
    assert.equal(body.data.assignments[0].status, "assigned");
  } finally {
    await closeServer(server);
  }
});


// 11. Customer city filter queries the Customer model.
test("GET /api/admin/leads filters by customer city", async (t) => {
  mockAuthentication(t);

  const customerId = "507f1f77bcf86cd799439016";
  let capturedCustomerFilter;

  t.mock.method(Customer, "find", (filter) => {
    capturedCustomerFilter = filter;
    return createQuery([{ _id: customerId }]);
  });

  let capturedEnquiryFilter;

  t.mock.method(Enquiry, "find", (filter) => {
    capturedEnquiryFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Enquiry, "countDocuments", async () => 0);
  t.mock.method(LeadAssignment, "find", () => createQuery([]));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads?customerCity=Mumbai`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.deepEqual(capturedCustomerFilter, {
      city: { $regex: "Mumbai", $options: "i" },
    });
    assert.deepEqual(capturedEnquiryFilter.customerId, {
      $in: [customerId],
    });
    assert.equal(body.filters.customerCity, "Mumbai");
  } finally {
    await closeServer(server);
  }
});

// 12. Customer district and state filters are combined.
test("GET /api/admin/leads filters by customer district and state", async (t) => {
  mockAuthentication(t);

  let capturedCustomerFilter;

  t.mock.method(Customer, "find", (filter) => {
    capturedCustomerFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Enquiry, "find", () => createQuery([]));
  t.mock.method(Enquiry, "countDocuments", async () => 0);
  t.mock.method(LeadAssignment, "find", () => createQuery([]));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads?customerDistrict=Thane&customerState=Maharashtra`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.deepEqual(capturedCustomerFilter, {
      district: { $regex: "Thane", $options: "i" },
      state: { $regex: "Maharashtra", $options: "i" },
    });
    assert.equal(body.filters.customerDistrict, "Thane");
    assert.equal(body.filters.customerState, "Maharashtra");
  } finally {
    await closeServer(server);
  }
});

// 13. Event location filter uses the Enquiry model.
test("GET /api/admin/leads filters by event location", async (t) => {
  mockAuthentication(t);

  let capturedEnquiryFilter;

  t.mock.method(Enquiry, "find", (filter) => {
    capturedEnquiryFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Enquiry, "countDocuments", async () => 0);
  t.mock.method(LeadAssignment, "find", () => createQuery([]));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads?eventLocation=Mumbai`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.deepEqual(capturedEnquiryFilter.eventLocation, {
      $regex: "Mumbai",
      $options: "i",
    });
    assert.equal(body.filters.eventLocation, "Mumbai");
  } finally {
    await closeServer(server);
  }
});

// 14. Legacy city parameter remains supported.
test("GET /api/admin/leads supports city as a legacy event location filter", async (t) => {
  mockAuthentication(t);

  let capturedEnquiryFilter;

  t.mock.method(Enquiry, "find", (filter) => {
    capturedEnquiryFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Enquiry, "countDocuments", async () => 0);
  t.mock.method(LeadAssignment, "find", () => createQuery([]));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads?city=Pune`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(capturedEnquiryFilter.eventLocation, {
      $regex: "Pune",
      $options: "i",
    });
    assert.equal(body.filters.city, "Pune");
  } finally {
    await closeServer(server);
  }
});

// 15. Invalid non-string customer location filter is rejected.
test("GET /api/admin/leads rejects array customer city filters", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads?customerCity=Mumbai&customerCity=Pune`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.match(body.message, /customerCity/);
  } finally {
    await closeServer(server);
  }
});

// 16. Regex characters in filter input are treated literally.
test("GET /api/admin/leads escapes regex characters in customer city", async (t) => {
  mockAuthentication(t);

  let capturedCustomerFilter;

  t.mock.method(Customer, "find", (filter) => {
    capturedCustomerFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Enquiry, "find", () => createQuery([]));
  t.mock.method(Enquiry, "countDocuments", async () => 0);
  t.mock.method(LeadAssignment, "find", () => createQuery([]));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/leads?customerCity=Mum.*`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    assert.equal(response.status, 200);
    assert.deepEqual(capturedCustomerFilter, {
      city: { $regex: "Mum\\.\\*", $options: "i" },
    });
  } finally {
    await closeServer(server);
  }
});
