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

const app = require("../app");

const adminUserId = "507f1f77bcf86cd799439012";
const adminId = "507f1f77bcf86cd799439013";
const customerId = "507f1f77bcf86cd799439022";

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

function mockAuthentication(
  t,
  role = "admin",
  adminType = "admin",
  department = "customer_manager"
) {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-customer-admin-test",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: adminUserId,
    firebaseUid: "firebase-customer-admin-test",
    phoneNumber: "+911234567890",
    role,
    accountStatus: "active",
  }));

  if (role === "admin") {
t.mock.method(Admin, "findOne", async () => ({
  _id: adminId,
  userId: adminUserId,
  adminType,
  department,
  permissions: [],
}));
  }

  if (role === "customer") {
    t.mock.method(Customer, "findOne", async () => ({
      _id: customerId,
      userId: adminUserId,
    }));
  }

  if (role === "vendor") {
    t.mock.method(Vendor, "findOne", async () => ({
      _id: customerId,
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

// 1. Unauthenticated users cannot list customers.
test("GET /api/admin/customers returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/customers`);
    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 2. Customers cannot access Admin customer management.
test("GET /api/admin/customers returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/customers`, {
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

// 3. Vendors cannot access Admin customer management.
test("GET /api/admin/customers returns 403 for a vendor", async (t) => {
  mockAuthentication(t, "vendor");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/customers`, {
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

// 4. Admin can list customers.
test("GET /api/admin/customers allows customer_manager to list customers", async (t) => {
  mockAuthentication(t);

  const customer = {
    _id: customerId,
    city: "Mumbai",
    state: "Maharashtra",
    userId: {
      _id: adminUserId,
      fullName: "Test Customer",
      email: "customer@example.com",
      phoneNumber: "+911234567890",
      accountStatus: "active",
    },
  };

  t.mock.method(User, "find", () =>
    createQuery([{ _id: adminUserId }]),
  );

  t.mock.method(Customer, "find", () =>
    createQuery([customer]),
  );

  t.mock.method(Customer, "countDocuments", async () => 1);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/customers`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.total, 1);
    assert.equal(body.data[0].city, "Mumbai");
    assert.equal(body.data[0].userId.fullName, "Test Customer");
  } finally {
    await closeServer(server);
  }
});

// 5. Super admin can list customers.
test("GET /api/admin/customers allows a super_admin to list customers", async (t) => {
  mockAuthentication(t, "admin", "super_admin");

  t.mock.method(User, "find", () =>
    createQuery([{ _id: adminUserId }]),
  );

  t.mock.method(Customer, "find", () => createQuery([]));
  t.mock.method(Customer, "countDocuments", async () => 0);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/customers`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.total, 0);
  } finally {
    await closeServer(server);
  }
});

// Normal admins cannot access Customer Management.
test("GET /api/admin/customers returns 403 for a normal admin", async (t) => {
  mockAuthentication(t, "admin", "admin", null);

  const { server, baseUrl } = await startServer();

  try {
const response = await fetch(`${baseUrl}/api/admin/customers`, {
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

// 6. Customer listing supports search and location filters.
test("GET /api/admin/customers supports search, city, state and status filters", async (t) => {
  mockAuthentication(t);

  let capturedUserFilter;
  let capturedCustomerFilter;

  t.mock.method(User, "find", (filter) => {
    capturedUserFilter = filter;
    return createQuery([{ _id: adminUserId }]);
  });

  // Mock public Customer ID lookup.
  t.mock.method(Customer, "findOne", () => {
    return createQuery(null);
  });

  t.mock.method(Customer, "find", (filter) => {
    capturedCustomerFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Customer, "countDocuments", async () => 0);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers?search=Test%20Customer&city=Mumbai&state=Maharashtra&status=active`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.equal(capturedUserFilter.role, "customer");
    assert.equal(capturedUserFilter.accountStatus, "active");
    assert.equal(capturedUserFilter.$or.length, 3);

    assert.equal(
      capturedUserFilter.$or[0].fullName.source,
      "Test Customer"
    );

    assert.equal(
      capturedCustomerFilter.city.source,
      "^Mumbai$"
    );

    assert.equal(
      capturedCustomerFilter.state.source,
      "^Maharashtra$"
    );
  } finally {
    await closeServer(server);
  }
});


test("GET /api/admin/customers searches by Customer ID", async (t) => {
  mockAuthentication(t);

  const customerId = "507f1f77bcf86cd799439088";
  const customerUserId = "507f1f77bcf86cd799439089";

  let capturedCustomerFilter;

  t.mock.method(User, "find", () => createQuery([]));

  // Mock public Customer ID lookup.
  t.mock.method(Customer, "findOne", () => createQuery(null));

  // Mock MongoDB Customer _id lookup.
  t.mock.method(Customer, "findById", (id) => {
    assert.equal(id.toString(), customerId);

    return createQuery({
      _id: customerId,
      userId: customerUserId,
    });
  });

  // Mock customer account lookup.
  t.mock.method(User, "findOne", (filter) => {
    if (filter.firebaseUid) {
      return Promise.resolve({
        _id: adminUserId,
        firebaseUid: "firebase-customer-admin-test",
        phoneNumber: "+911234567890",
        role: "admin",
        accountStatus: "active",
      });
    }

    assert.equal(filter._id, customerUserId);
    assert.equal(filter.role, "customer");

    return createQuery({
      _id: customerUserId,
    });
  });

  t.mock.method(Customer, "find", (filter) => {
    capturedCustomerFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Customer, "countDocuments", async () => 0);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers?search=${customerId}`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.deepEqual(
      capturedCustomerFilter.userId.$in,
      [customerUserId]
    );
  } finally {
    await closeServer(server);
  }
});


// 7. Customer listing supports pagination.
test("GET /api/admin/customers supports pagination", async (t) => {
  mockAuthentication(t);

  let capturedSkip;
  let capturedLimit;

  t.mock.method(User, "find", () =>
    createQuery([{ _id: adminUserId }]),
  );

  t.mock.method(Customer, "find", () => ({
    populate() {
      return this;
    },
    sort() {
      return this;
    },
    skip(value) {
      capturedSkip = value;
      return this;
    },
    limit(value) {
      capturedLimit = value;
      return this;
    },
    lean: async () => [],
  }));

  t.mock.method(Customer, "countDocuments", async () => 25);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers?page=2&limit=10`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.page, 2);
    assert.equal(body.limit, 10);
    assert.equal(body.total, 25);
    assert.equal(body.totalPages, 3);

    assert.equal(capturedSkip, 10);
    assert.equal(capturedLimit, 10);
  } finally {
    await closeServer(server);
  }
});

// 8. Invalid status is rejected.
test("GET /api/admin/customers returns 400 for an invalid status", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers?status=blocked`,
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

// 9. Invalid pagination is rejected.
test("GET /api/admin/customers returns 400 for invalid pagination", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers?page=0&limit=100`,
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

// 10. Invalid customer ID is rejected.
test("GET /api/admin/customers/:id returns 400 for an invalid ID", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/invalid-id`,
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


// 11. Admin can view a customer profile with enquiry history.
test("GET /api/admin/customers/:id returns customer details", async (t) => {
  mockAuthentication(t);

  const customer = {
    _id: customerId,
    city: "Mumbai",
    state: "Maharashtra",
    userId: {
      _id: adminUserId,
      fullName: "Test Customer",
      email: "customer@example.com",
      phoneNumber: "+911234567890",
      accountStatus: "active",
      createdAt: new Date("2026-01-01"),
      lastLoginAt: new Date("2026-12-01"),
    },
  };

  const enquiries = [
    {
      _id: "507f1f77bcf86cd799439099",
      customerId,
      vendorId: {
        businessName: "Test Event Vendor",
      },
      eventTypeId: {
        name: "Wedding",
      },
      status: "pending",
    },
  ];

  t.mock.method(Customer, "findOne", () =>
    createQuery(customer)
  );

  t.mock.method(Enquiry, "find", () =>
    createQuery(enquiries)
  );

  t.mock.method(Enquiry, "countDocuments", async () =>
    enquiries.length
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/${customerId}`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.equal(body.data._id, customerId);
    assert.equal(body.data.city, "Mumbai");
    assert.equal(body.data.userId.fullName, "Test Customer");

    assert.equal(body.data.totalEnquiries, 1);
    assert.equal(body.data.enquiryHistory.length, 1);
    assert.equal(
      body.data.enquiryHistory[0].vendorId.businessName,
      "Test Event Vendor"
    );
    assert.equal(
      body.data.enquiryHistory[0].eventTypeId.name,
      "Wedding"
    );
  } finally {
    await closeServer(server);
  }
});


// 12. Missing customer returns 404.
test("GET /api/admin/customers/:id returns 404 when customer is missing", async (t) => {
  mockAuthentication(t);

  t.mock.method(Customer, "findOne", () =>
    createQuery(null),
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/${customerId}`,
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


function testCustomerStatusAction(action, currentStatus, expectedStatus) {
  test(`PATCH /api/admin/customers/:id/${action} updates customer status`, async (t) => {
    mockAuthentication(t);

    const customer = {
      _id: customerId,
      userId: {
        _id: "507f1f77bcf86cd799439099",
        fullName: "Test Customer",
        email: "customer@example.com",
        phoneNumber: "+911234567890",
        accountStatus: currentStatus,
      },
    };

    const updatedUser = {
      _id: customer.userId._id,
      fullName: "Test Customer",
      email: "customer@example.com",
      phoneNumber: "+911234567890",
      accountStatus: expectedStatus,
    };

    t.mock.method(Customer, "findById", () => ({
      populate: async () => customer,
    }));

    t.mock.method(User, "findOneAndUpdate", () => ({
      select: async () => updatedUser,
    }));

    const { server, baseUrl } = await startServer();

    try {
      const response = await fetch(
        `${baseUrl}/api/admin/customers/${customerId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: "Bearer valid-test-token",
          },
        },
      );

      const body = await response.json();

      assert.equal(response.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.user.accountStatus, expectedStatus);
    } finally {
      await closeServer(server);
    }
  });
}

// Test all four customer status actions.
testCustomerStatusAction("activate", "suspended", "active");
testCustomerStatusAction("deactivate", "active", "suspended");
testCustomerStatusAction("block", "active", "disabled");
testCustomerStatusAction("unblock", "disabled", "active");

// Invalid status transition returns 409.
test("PATCH /api/admin/customers/:id/activate returns 409 for an active customer", async (t) => {
  mockAuthentication(t);

  const customer = {
    _id: customerId,
    userId: {
      _id: "507f1f77bcf86cd799439099",
      accountStatus: "active",
    },
  };

  t.mock.method(Customer, "findById", () => ({
    populate: async () => customer,
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/${customerId}/activate`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

 // Customer dashboard statistics tests

test("GET /api/admin/customers/stats returns dashboard statistics for admin", async (t) => {
  mockAuthentication(t);

  const capturedFilters = [];

  const expectedCounts = [120, 95, 12, 35];
  let callIndex = 0;

  t.mock.method(User, "countDocuments", async (filter) => {
    capturedFilters.push(filter);
    return expectedCounts[callIndex++];
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/stats`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.deepEqual(body.data, {
      totalCustomers: 120,
      activeCustomers: 95,
      newCustomersLast7Days: 12,
      newCustomersLast30Days: 35,
    });

    assert.equal(capturedFilters.length, 4);
    assert.ok(capturedFilters.every(
      (filter) => filter.role === "customer"
    ));

    assert.equal(capturedFilters[1].accountStatus, "active");

    const now = Date.now();

    const sevenDayRange = capturedFilters[2].createdAt;
    const thirtyDayRange = capturedFilters[3].createdAt;

    assert.ok(sevenDayRange.$gte instanceof Date);
    assert.ok(sevenDayRange.$lte instanceof Date);
    assert.ok(thirtyDayRange.$gte instanceof Date);
    assert.ok(thirtyDayRange.$lte instanceof Date);

    assert.ok(
      Math.abs((sevenDayRange.$lte - sevenDayRange.$gte) - 7 * 24 * 60 * 60 * 1000) < 1000
    );

    assert.ok(
      Math.abs((thirtyDayRange.$lte - thirtyDayRange.$gte) - 30 * 24 * 60 * 60 * 1000) < 1000
    );

    assert.ok(Math.abs(sevenDayRange.$lte.getTime() - now) < 5000);
    assert.ok(Math.abs(thirtyDayRange.$lte.getTime() - now) < 5000);
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/customers/stats returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/stats`
    );

    assert.equal(response.status, 401);
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/customers/stats returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/stats`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    assert.equal(response.status, 403);
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/customers/stats returns 403 for a vendor", async (t) => {
  mockAuthentication(t, "vendor");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/stats`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    assert.equal(response.status, 403);
  } finally {
    await closeServer(server);
  }
});


test("GET /api/admin/customers/stats forwards database errors", async (t) => {
  mockAuthentication(t);

  t.mock.method(User, "countDocuments", async () => {
    throw new Error("Database error");
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/stats`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    assert.equal(response.status, 500);
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/customers/stats/cities returns city-wise customer counts for admin", async (t) => {
  mockAuthentication(t);

  const expectedCityStats = [
    { city: "Mumbai", totalCustomers: 120 },
    { city: "Pune", totalCustomers: 85 },
  ];

  let capturedPipeline;

  t.mock.method(Customer, "aggregate", async (pipeline) => {
    capturedPipeline = pipeline;
    return expectedCityStats;
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/stats/cities`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 2);
    assert.deepEqual(body.data, expectedCityStats);

    assert.ok(Array.isArray(capturedPipeline));
    assert.ok(
      capturedPipeline.some((stage) => stage.$lookup)
    );
    assert.ok(
      capturedPipeline.some((stage) => stage.$group)
    );
  } finally {
    await closeServer(server);
  }
});

 // Admin Customer Profile Editing Tests

test("PATCH /api/admin/customers/:id updates customer profile fields", async (t) => {
  mockAuthentication(t);

  let userSaved = false;
  let customerSaved = false;

  const user = {
    _id: adminUserId,
    fullName: "Old Name",
    email: "customer@example.com",
    phoneNumber: "+911234567890",
    accountStatus: "active",
    save: async function () {
      userSaved = true;
    },
  };

  const customer = {
    _id: customerId,
    city: "Pune",
    state: "Maharashtra",
    profileImageUrl: "https://example.com/old.jpg",
    userId: user,
    save: async function () {
      customerSaved = true;
    },
    toObject: function () {
      return {
        _id: this._id,
        city: this.city,
        state: this.state,
        profileImageUrl: this.profileImageUrl,
        userId: this.userId,
      };
    },
  };

  t.mock.method(Customer, "findById", () => ({
    populate: async () => customer,
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/${customerId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: "Rahul Sharma",
          city: "Mumbai",
          state: "Maharashtra",
        }),
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.userId.fullName, "Rahul Sharma");
    assert.equal(body.data.city, "Mumbai");
    assert.equal(userSaved, true);
    assert.equal(customerSaved, true);

    // Read-only fields remain unchanged.
    assert.equal(body.data.userId.email, "customer@example.com");
    assert.equal(body.data.userId.phoneNumber, "+911234567890");
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/customers/:id updates profile image", async (t) => {
  mockAuthentication(t);

  const customer = {
    _id: customerId,
    city: "Mumbai",
    userId: {
      _id: adminUserId,
      fullName: "Test Customer",
      email: "customer@example.com",
      phoneNumber: "+911234567890",
      accountStatus: "active",
      save: async () => {},
    },
    save: async function () {},
    toObject: function () {
      return {
        _id: this._id,
        city: this.city,
        profileImageUrl: this.profileImageUrl,
        userId: this.userId,
      };
    },
  };

  t.mock.method(Customer, "findById", () => ({
    populate: async () => customer,
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/${customerId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profileImageUrl: "https://example.com/profile.jpg",
        }),
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.data.profileImageUrl, "https://example.com/profile.jpg");
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/customers/:id rejects email and mobile updates", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    for (const field of ["email", "phoneNumber"]) {
      const response = await fetch(
        `${baseUrl}/api/admin/customers/${customerId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: "Bearer valid-test-token",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            [field]: field === "email"
              ? "new@example.com"
              : "+919876543210",
          }),
        }
      );

      const body = await response.json();

      assert.equal(response.status, 400);
      assert.equal(body.success, false);
    }
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/customers/:id rejects an empty request", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/${customerId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      }
    );

    assert.equal(response.status, 400);
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/customers/:id returns 404 when customer is missing", async (t) => {
  mockAuthentication(t);

  t.mock.method(Customer, "findById", () => ({
    populate: async () => null,
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/${customerId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          city: "Mumbai",
        }),
      }
    );

    assert.equal(response.status, 404);
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/customers/:id returns 400 for invalid customer ID", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/invalid-id`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          city: "Mumbai",
        }),
      }
    );

    assert.equal(response.status, 400);
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/customers/:id returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/${customerId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          city: "Mumbai",
        }),
      }
    );

    assert.equal(response.status, 401);
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/customers/:id returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/${customerId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          city: "Mumbai",
        }),
      }
    );

    assert.equal(response.status, 403);
  } finally {
    await closeServer(server);
  }
});



// CSV export: Admin can download customer records.
test("GET /api/admin/customers/export downloads customer CSV", async (t) => {
  mockAuthentication(t);

  const customer = {
    _id: customerId,
    publicCustomerId: "HEC00001",
    city: "Mumbai",
    state: "Maharashtra",
    userId: {
      fullName: "Test Customer",
      email: "customer@example.com",
      phoneNumber: "+911234567890",
      accountStatus: "active",
      createdAt: new Date("2026-12-01T10:00:00.000Z"),
    },
  };

  t.mock.method(User, "find", () =>
    createQuery([{ _id: adminUserId }])
  );

  t.mock.method(Customer, "find", () =>
    createQuery([customer])
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/export`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const csv = await response.text();

    assert.equal(response.status, 200);
    assert.match(
      response.headers.get("content-type"),
      /text\/csv/
    );
    assert.match(
      response.headers.get("content-disposition"),
      /harevent-customers\.csv/
    );

    assert.ok(csv.includes('"Public Customer ID"'));
    assert.match(csv, /Public Customer ID/);
    assert.match(csv, /MongoDB Customer ID/);
    assert.match(csv, /Name/);
    assert.match(csv, /Email/);
    assert.match(csv, /Mobile/);
    assert.match(csv, /City/);
    assert.match(csv, /State/);
    assert.match(csv, /Account Status/);
    assert.match(csv, /Registration Date/);

    assert.match(csv, /HEC00001/);
    assert.match(csv, /Test Customer/);
    assert.match(csv, /customer@example\.com/);
    assert.match(csv, /Mumbai/);
    assert.match(csv, /Maharashtra/);
    assert.match(csv, /active/);
  } finally {
    await closeServer(server);
  }
});

// CSV export applies customer search and location/status filters.
test("GET /api/admin/customers/export applies customer filters", async (t) => {
  mockAuthentication(t);

  let capturedUserFilter;
  let capturedCustomerFilter;

  t.mock.method(User, "find", (filter) => {
    capturedUserFilter = filter;
    return createQuery([{ _id: adminUserId }]);
  });

  t.mock.method(Customer, "find", (filter) => {
    capturedCustomerFilter = filter;
    return createQuery([]);
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/export?city=Mumbai&state=Maharashtra&status=active`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const csv = await response.text();

    assert.equal(response.status, 200);
    assert.match(csv, /Public Customer ID/);

    assert.equal(capturedUserFilter.role, "customer");
    assert.equal(capturedUserFilter.accountStatus, "active");

    assert.equal(
      capturedCustomerFilter.city.test("Mumbai"),
      true
    );

    assert.equal(
      capturedCustomerFilter.state.test("Maharashtra"),
      true
    );
  } finally {
    await closeServer(server);
  }
});

// Non-admin users cannot export customer records.
test("GET /api/admin/customers/export returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/customers/export`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    assert.equal(response.status, 403);
  } finally {
    await closeServer(server);
  }
});
