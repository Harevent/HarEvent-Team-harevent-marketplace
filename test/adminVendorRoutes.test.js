const process = require("node:process");

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/harevent_test";
process.env.FIREBASE_PROJECT_ID = "harevent-test";
process.env.CLIENT_URL = "http://localhost:5173";

const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const cloudinary = require("../config/cloudinary");
const VendorOnboarding = require("../models/VendorOnboarding");

const { firebaseAuth } = require("../config/firebase");

const User = require("../models/User");
const Admin = require("../models/Admin");
const Customer = require("../models/Customer");
const Vendor = require("../models/Vendor");
const SubscriptionPlan = require("../models/SubscriptionPlan");
const VendorSubscription = require("../models/VendorSubscription");

const app = require("../app");

const adminUserId = "507f1f77bcf86cd799439012";
const adminId = "507f1f77bcf86cd799439013";
const vendorId = "507f1f77bcf86cd799439021";
const categoryId = "507f1f77bcf86cd799439031";
const basicPlanId = "507f1f77bcf86cd799439041";
const subscriptionId = "507f1f77bcf86cd799439051";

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

// adminType distinguishes admin and super_admin.
// Both have User.role === "admin".
function mockAuthentication(t, role = "admin", adminType = "admin") {
  t.mock.method(firebaseAuth, "verifyIdToken", async () => ({
    uid: "firebase-vendor-admin-test",
    phone_number: "+911234567890",
  }));

  t.mock.method(User, "findOne", async () => ({
    _id: adminUserId,
    firebaseUid: "firebase-vendor-admin-test",
    phoneNumber: "+911234567890",
    role,
    accountStatus: "active",
  }));

if (role === "admin") {
  t.mock.method(Admin, "findOne", async () => ({
    _id: adminId,
    userId: adminUserId,
    adminType,
    department:
      adminType === "super_admin" ? null : "vendor_manager",
  }));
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

// Supports the Mongoose query .session() call used by approveVendor.
function createSessionQuery(result) {
  return {
    session() {
      return Promise.resolve(result);
    },
  };
}

// Mock MongoDB transaction for controller-level tests.
function mockApprovalSession(t) {
  const session = {
    withTransaction: async (callback) => callback(),
    endSession: async () => {},
  };

  t.mock.method(mongoose, "startSession", async () => session);

  return session;
}

// 1. Unauthenticated users cannot list vendor applications.
test("GET /api/admin/vendors returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/vendors`);
    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 2. Customers cannot access Admin vendor applications.
test("GET /api/admin/vendors returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/vendors`, {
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

// 3. Vendors cannot access Admin vendor applications.
test("GET /api/admin/vendors returns 403 for a vendor", async (t) => {
  mockAuthentication(t, "vendor");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/vendors`, {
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

// 4. Admin can list pending vendor applications.
test("GET /api/admin/vendors allows an admin to list applications", async (t) => {
  mockAuthentication(t, "admin", "admin");

  const vendor = {
    _id: vendorId,
    businessName: "Test Wedding Events",
    approvalStatus: "pending",
    isActive: false,
  };

  t.mock.method(Vendor, "find", () => createQuery([vendor]));
  t.mock.method(Vendor, "countDocuments", async () => 1);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/vendors`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.total, 1);
    assert.equal(body.data[0].businessName, "Test Wedding Events");
  } finally {
    await closeServer(server);
  }
});

// 5. Super admin can list pending vendor applications.
test("GET /api/admin/vendors allows a super_admin to list applications", async (t) => {
  mockAuthentication(t, "admin", "super_admin");

  const vendor = {
    _id: vendorId,
    businessName: "Test Wedding Events",
    approvalStatus: "pending",
    isActive: false,
  };

  t.mock.method(Vendor, "find", () => createQuery([vendor]));
  t.mock.method(Vendor, "countDocuments", async () => 1);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/admin/vendors`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.total, 1);
  } finally {
    await closeServer(server);
  }
});

// 6. Invalid vendor IDs are rejected.
test("GET /api/admin/vendors/:id returns 400 for an invalid ID", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/invalid-id`,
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

// 7. Admin approves a pending vendor and creates Basic subscription.
test("PATCH /api/admin/vendors/:id/approve approves vendor and activates Basic subscription", async (t) => {
  mockAuthentication(t);
  mockApprovalSession(t);

  const pendingVendor = {
    _id: vendorId,
    categoryIds: [categoryId],
    approvalStatus: "pending",
    isActive: false,
    save: async function () {
      return this;
    },
  };

  const basicPlan = {
    _id: basicPlanId,
    name: "BASIC",
    currency: "INR",
    isActive: true,
  };

  t.mock.method(
    Vendor,
    "findOne",
    () => createSessionQuery(pendingVendor),
  );

  t.mock.method(
    SubscriptionPlan,
    "findOne",
    () => createSessionQuery(basicPlan),
  );

  t.mock.method(
    VendorSubscription,
    "findOne",
    () => createSessionQuery(null),
  );

  t.mock.method(
    VendorSubscription,
    "findOneAndUpdate",
    async () => null,
  );

  let capturedSubscription;
  let capturedOptions;

  t.mock.method(
    VendorSubscription,
    "create",
    async (documents, options) => {
      capturedSubscription = documents[0];
      capturedOptions = options;

      return [
        {
          ...documents[0],
          _id: subscriptionId,
        },
      ];
    },
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/approve`,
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

    assert.equal(body.data.vendor.approvalStatus, "approved");
    assert.equal(body.data.vendor.isActive, true);
    assert.equal(body.data.vendor.reviewedBy, adminUserId);

    assert.equal(body.data.subscription.status, "active");
    assert.equal(body.data.subscription.finalAmount, 0);

    assert.equal(capturedSubscription.vendorId, pendingVendor._id);
    assert.equal(capturedSubscription.planId, basicPlanId);
    assert.deepEqual(capturedSubscription.selectedCategoryIds, [categoryId]);

    assert.equal(capturedSubscription.status, "active");
    assert.equal(capturedSubscription.finalAmount, 0);

    assert.equal(capturedSubscription.priceBreakdown.length, 1);
    assert.equal(capturedSubscription.priceBreakdown[0].amount, 0);
    assert.equal(capturedSubscription.priceBreakdown[0].currency, "INR");

    assert.ok(capturedSubscription.startsAt instanceof Date);
    assert.ok(capturedSubscription.expiresAt instanceof Date);

    assert.equal(
      capturedSubscription.expiresAt.getUTCFullYear(),
      capturedSubscription.startsAt.getUTCFullYear() + 1,
    );

    assert.ok(capturedOptions.session);
    assert.equal(pendingVendor.approvalStatus, "approved");
    assert.equal(pendingVendor.isActive, true);
    assert.equal(pendingVendor.reviewedBy, adminUserId);
    assert.ok(pendingVendor.reviewedAt instanceof Date);
  } finally {
    await closeServer(server);
  }
});

// 8. Admin approval activates an existing pending Basic subscription.
test("PATCH /api/admin/vendors/:id/approve activates existing pending Basic subscription without creating another", async (t) => {
  mockAuthentication(t);
  mockApprovalSession(t);

  const pendingVendor = {
    _id: vendorId,
    categoryIds: [categoryId],
    approvalStatus: "pending",
    isActive: false,
    save: async function () {
      return this;
    },
  };

  const basicPlan = {
    _id: basicPlanId,
    name: "BASIC",
    currency: "INR",
    isActive: true,
  };

  t.mock.method(
    Vendor,
    "findOne",
    () => createSessionQuery(pendingVendor),
  );

  t.mock.method(
    SubscriptionPlan,
    "findOne",
    () => createSessionQuery(basicPlan),
  );

  t.mock.method(
    VendorSubscription,
    "findOne",
    () => createSessionQuery(null),
  );

  const existingPendingSubscription = {
    _id: subscriptionId,
    vendorId,
    planId: basicPlanId,
    status: "active",
    finalAmount: 0,
    startsAt: new Date(),
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  };

  let capturedFilter;
  let capturedUpdate;
  let capturedOptions;
  let createCalled = false;

  t.mock.method(
    VendorSubscription,
    "findOneAndUpdate",
    async (filter, update, options) => {
      capturedFilter = filter;
      capturedUpdate = update;
      capturedOptions = options;
      return existingPendingSubscription;
    },
  );

  t.mock.method(
    VendorSubscription,
    "create",
    async () => {
      createCalled = true;
      throw new Error("Should not create a duplicate subscription.");
    },
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/approve`,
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

    assert.equal(body.data.vendor.approvalStatus, "approved");
    assert.equal(body.data.vendor.isActive, true);

    assert.equal(body.data.subscription._id, subscriptionId);
    assert.equal(body.data.subscription.status, "active");

    assert.deepEqual(capturedFilter, {
      vendorId,
      planId: basicPlanId,
      status: "pending",
    });

    assert.equal(capturedUpdate.$set.status, "active");
    assert.ok(capturedUpdate.$set.startsAt instanceof Date);
    assert.ok(capturedUpdate.$set.expiresAt instanceof Date);

    assert.equal(capturedOptions.new, true);
    assert.equal(capturedOptions.runValidators, true);

    assert.equal(createCalled, false);
  } finally {
    await closeServer(server);
  }
});

// 9. Admin cannot reject without a reason.
test("PATCH /api/admin/vendors/:id/reject requires a rejection reason", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/reject`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 10. Admin can reject a pending vendor with a reason.
test("PATCH /api/admin/vendors/:id/reject rejects a pending vendor", async (t) => {
  mockAuthentication(t);

  const rejectedVendor = {
    _id: vendorId,
    approvalStatus: "rejected",
    isActive: false,
    rejectionReason: "Incomplete business details",
    reviewedBy: adminUserId,
  };

  let capturedFilter;
  let capturedUpdate;

  t.mock.method(
    Vendor,
    "findOneAndUpdate",
    async (filter, update) => {
      capturedFilter = filter;
      capturedUpdate = update;
      return rejectedVendor;
    },
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/reject`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rejectionReason: "  Incomplete business details  ",
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.approvalStatus, "rejected");
    assert.equal(body.data.isActive, false);

    assert.equal(capturedFilter.approvalStatus, "pending");
    assert.equal(
      capturedUpdate.$set.rejectionReason,
      "Incomplete business details",
    );
    assert.equal(capturedUpdate.$set.reviewedBy, adminUserId);
    assert.ok(capturedUpdate.$set.reviewedAt instanceof Date);
  } finally {
    await closeServer(server);
  }
});

// 11. Admin can view a vendor application by ID.
test("GET /api/admin/vendors/:id returns vendor details", async (t) => {
  mockAuthentication(t);

  const vendor = {
    _id: vendorId,
    approvalStatus: "pending",
    isActive: false,
  };

  t.mock.method(Vendor, "findOne", () => createQuery(vendor));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}`,
      {
        headers: { Authorization: "Bearer valid-test-token" },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data._id, vendorId);
    assert.equal(body.data.approvalStatus, "pending");
  } finally {
    await closeServer(server);
  }
});

// 12. Return 404 when the vendor application does not exist.
test("GET /api/admin/vendors/:id returns 404 when vendor is missing", async (t) => {
  mockAuthentication(t);

  t.mock.method(Vendor, "findOne", () => createQuery(null));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}`,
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

// 13. Return 409 when attempting to approve an already reviewed vendor.
test("PATCH /api/admin/vendors/:id/approve returns 409 when already reviewed", async (t) => {
  mockAuthentication(t);
  mockApprovalSession(t);

  t.mock.method(
    Vendor,
    "findOne",
    () => createSessionQuery(null),
  );

  t.mock.method(Vendor, "exists", async () => ({
    _id: vendorId,
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/approve`,
      {
        method: "PATCH",
        headers: { Authorization: "Bearer valid-test-token" },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 14. Return 404 when approving a missing vendor.
test("PATCH /api/admin/vendors/:id/approve returns 404 when vendor is missing", async (t) => {
  mockAuthentication(t);
  mockApprovalSession(t);

  t.mock.method(
    Vendor,
    "findOne",
    () => createSessionQuery(null),
  );

  t.mock.method(Vendor, "exists", async () => null);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/approve`,
      {
        method: "PATCH",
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

// 15. Return 409 when attempting to reject an already reviewed vendor.
test("PATCH /api/admin/vendors/:id/reject returns 409 when already reviewed", async (t) => {
  mockAuthentication(t);

  t.mock.method(Vendor, "findOneAndUpdate", async () => null);
  t.mock.method(Vendor, "exists", async () => ({
    _id: vendorId,
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/reject`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rejectionReason: "Incomplete business details",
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

// 16. Return 404 when rejecting a missing vendor.
test("PATCH /api/admin/vendors/:id/reject returns 404 when vendor is missing", async (t) => {
  mockAuthentication(t);

  t.mock.method(Vendor, "findOneAndUpdate", async () => null);
  t.mock.method(Vendor, "exists", async () => null);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/reject`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rejectionReason: "Incomplete business details",
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});


// 17. Admin can fetch vendor dashboard statistics.
test("GET /api/admin/vendors/dashboard/stats returns vendor statistics", async (t) => {
  mockAuthentication(t);
    t.mock.method(SubscriptionPlan, "findOne", () => ({
    select: () => ({
      lean: async () => ({ _id: basicPlanId }),
    }),
  }));

  t.mock.method(VendorSubscription, "countDocuments", async () => 55);

const counts = [100, 20, 70, 10, 60, 40, 12, 12];
  let callIndex = 0;

  t.mock.method(Vendor, "countDocuments", async () => {
    return counts[callIndex++];
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/dashboard/stats`,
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
      totalVendors: 100,
      pendingVendors: 20,
      approvedVendors: 70,
      rejectedVendors: 10,
      activeVendors: 60,
      inactiveVendors: 40,
      newVendors: 12,
      suspendedVendors: 12,
      newVendorsPeriod: "Last 30 days",
      freeVendors: 55,
      paidVendors: null,
      paidVendorCountAvailable: false,
    });

    assert.equal(callIndex, 8);
  } finally {
    await closeServer(server);
  }
});

// 18. Dashboard statistics require authentication.
test("GET /api/admin/vendors/dashboard/stats returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/dashboard/stats`
    );

    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 19. Customers cannot access vendor dashboard statistics.
test("GET /api/admin/vendors/dashboard/stats returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/dashboard/stats`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 20. Dashboard statistics return zero counts when no vendors exist.
test("GET /api/admin/vendors/dashboard/stats returns zero counts when no vendors exist", async (t) => {
  mockAuthentication(t);
    t.mock.method(VendorSubscription, "countDocuments", async () => 0);
  t.mock.method(Vendor, "countDocuments", async () => 0);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/dashboard/stats`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.equal(body.data.totalVendors, 0);
    assert.equal(body.data.pendingVendors, 0);
    assert.equal(body.data.approvedVendors, 0);
    assert.equal(body.data.rejectedVendors, 0);
    assert.equal(body.data.activeVendors, 0);
    assert.equal(body.data.inactiveVendors, 0);
    assert.equal(body.data.newVendors, 0);
    assert.equal(body.data.freeVendors, 0);
    assert.equal(body.data.paidVendors, null);
    assert.equal(body.data.paidVendorCountAvailable, false);
  } finally {
    await closeServer(server);
  }
});


// 21. Admin can search vendors by business name or public Vendor ID.
test("GET /api/admin/vendors supports business name and Vendor ID search", async (t) => {
  mockAuthentication(t);

  let capturedFilter;

  t.mock.method(Vendor, "find", (filter) => {
    capturedFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Vendor, "countDocuments", async () => 0);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors?search=Royal%20Events`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.equal(capturedFilter.approvalStatus, "pending");
    assert.equal(capturedFilter.deletedAt, null);
    assert.equal(capturedFilter.$or.length, 2);

    assert.equal(
      capturedFilter.$or[0].businessName.$regex,
      "Royal Events"
    );

    assert.equal(
      capturedFilter.$or[1].publicVendorId.$regex,
      "Royal Events"
    );
  } finally {
    await closeServer(server);
  }
});

// 22. Admin can filter vendors by location, category and event type.
test("GET /api/admin/vendors supports location and category filters", async (t) => {
  mockAuthentication(t);

  let capturedFilter;

  t.mock.method(Vendor, "find", (filter) => {
    capturedFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Vendor, "countDocuments", async () => 0);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors?city=Mumbai&state=Maharashtra&categoryId=${categoryId}&eventTypeId=${categoryId}`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.equal(capturedFilter["location.city"].$regex, "Mumbai");
    assert.equal(capturedFilter["location.state"].$regex, "Maharashtra");
    assert.equal(capturedFilter.categoryIds, categoryId);
    assert.equal(capturedFilter.eventTypeIds, categoryId);
  } finally {
    await closeServer(server);
  }
});

// 23. Admin can filter active and inactive vendors.
test("GET /api/admin/vendors supports active status filtering", async (t) => {
  mockAuthentication(t);

  let capturedFilter;

  t.mock.method(Vendor, "find", (filter) => {
    capturedFilter = filter;
    return createQuery([]);
  });

  t.mock.method(Vendor, "countDocuments", async () => 0);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors?status=all&isActive=false`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.equal(capturedFilter.approvalStatus, undefined);
    assert.equal(capturedFilter.isActive, false);
    assert.equal(capturedFilter.deletedAt, null);
  } finally {
    await closeServer(server);
  }
});

// 24. Invalid category IDs are rejected.
test("GET /api/admin/vendors returns 400 for an invalid category ID", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors?categoryId=invalid-id`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 25. Admin can activate an approved vendor.
test("PATCH /api/admin/vendors/:id/activation activates an approved vendor", async (t) => {
  mockAuthentication(t);

  let capturedFilter;
  let capturedUpdate;
  let capturedOptions;

  const activatedVendor = {
    _id: vendorId,
    approvalStatus: "approved",
    isActive: true,
  };

  t.mock.method(
    Vendor,
    "findOneAndUpdate",
    async (filter, update, options) => {
      capturedFilter = filter;
      capturedUpdate = update;
      capturedOptions = options;
      return activatedVendor;
    },
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/activation`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: true }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.isActive, true);

    assert.deepEqual(capturedFilter, {
      _id: vendorId,
      approvalStatus: "approved",
      deletedAt: null,
    });

    assert.deepEqual(capturedUpdate, {
      $set: { isActive: true },
    });

    assert.equal(capturedOptions.new, true);
    assert.equal(capturedOptions.runValidators, true);
  } finally {
    await closeServer(server);
  }
});

// 26. Admin can deactivate an approved vendor.
test("PATCH /api/admin/vendors/:id/activation deactivates an approved vendor", async (t) => {
  mockAuthentication(t);

  const deactivatedVendor = {
    _id: vendorId,
    approvalStatus: "approved",
    isActive: false,
  };

  t.mock.method(
    Vendor,
    "findOneAndUpdate",
    async () => deactivatedVendor,
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/activation`,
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

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.isActive, false);
  } finally {
    await closeServer(server);
  }
});

// 27. Invalid vendor IDs are rejected.
test("PATCH /api/admin/vendors/:id/activation returns 400 for an invalid ID", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/invalid-id/activation`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: true }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 28. Invalid activation request bodies are rejected.
test("PATCH /api/admin/vendors/:id/activation returns 400 for an invalid body", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/activation`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: "true" }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 29. Vendors that are not approved cannot be activated or deactivated.
test("PATCH /api/admin/vendors/:id/activation returns 409 for a non-approved vendor", async (t) => {
  mockAuthentication(t);

  t.mock.method(Vendor, "findOneAndUpdate", async () => null);

  t.mock.method(
    Vendor,
    "findOne",
    () => createQuery({ approvalStatus: "pending" }),
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/activation`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: true }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 30. Return 404 when the vendor does not exist.
test("PATCH /api/admin/vendors/:id/activation returns 404 for a missing vendor", async (t) => {
  mockAuthentication(t);

  t.mock.method(Vendor, "findOneAndUpdate", async () => null);
  t.mock.method(Vendor, "findOne", () => createQuery(null));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/activation`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: true }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});


// 31. Admin can suspend an approved vendor.
test("PATCH /api/admin/vendors/:id/suspend suspends an approved vendor", async (t) => {
  mockAuthentication(t);

  let capturedFilter;
  let capturedUpdate;
  let capturedOptions;

  const suspendedVendor = {
    _id: vendorId,
    publicVendorId: "VEN-001",
    isSuspended: true,
    suspensionReason: "Policy violation",
    suspendedAt: new Date(),
    suspendedBy: "admin-user-id",
  };

  t.mock.method(
    Vendor,
    "findOneAndUpdate",
    async (filter, update, options) => {
      capturedFilter = filter;
      capturedUpdate = update;
      capturedOptions = options;
      return suspendedVendor;
    },
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/suspend`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason: "Policy violation" }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.isSuspended, true);
    assert.equal(body.data.suspensionReason, "Policy violation");

    assert.deepEqual(capturedFilter, {
      _id: vendorId,
      deletedAt: null,
      approvalStatus: "approved",
      isSuspended: { $ne: true },
    });

    assert.equal(capturedUpdate.$set.isSuspended, true);
    assert.equal(capturedUpdate.$set.suspensionReason, "Policy violation");
    assert.ok(capturedUpdate.$set.suspendedAt instanceof Date);
    assert.ok(capturedUpdate.$set.suspendedBy);
    assert.equal(capturedUpdate.$set.reactivatedAt, null);
    assert.equal(capturedUpdate.$set.reactivatedBy, null);

    assert.equal(capturedOptions.new, true);
    assert.equal(capturedOptions.runValidators, true);
  } finally {
    await closeServer(server);
  }
});

// 32. Admin can reactivate a suspended vendor.
test("PATCH /api/admin/vendors/:id/reactivate reactivates a suspended vendor", async (t) => {
  mockAuthentication(t);

  let capturedFilter;
  let capturedUpdate;
  let capturedOptions;

  const reactivatedVendor = {
    _id: vendorId,
    publicVendorId: "VEN-001",
    isSuspended: false,
    suspensionReason: null,
    reactivatedAt: new Date(),
    reactivatedBy: "admin-user-id",
  };

  t.mock.method(
    Vendor,
    "findOneAndUpdate",
    async (filter, update, options) => {
      capturedFilter = filter;
      capturedUpdate = update;
      capturedOptions = options;
      return reactivatedVendor;
    },
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/reactivate`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.isSuspended, false);

    assert.deepEqual(capturedFilter, {
      _id: vendorId,
      deletedAt: null,
      approvalStatus: "approved",
      isSuspended: true,
    });

    assert.equal(capturedUpdate.$set.isSuspended, false);
    assert.equal(capturedUpdate.$set.suspensionReason, null);
    assert.ok(capturedUpdate.$set.reactivatedAt instanceof Date);
    assert.ok(capturedUpdate.$set.reactivatedBy);

    assert.equal(capturedOptions.new, true);
    assert.equal(capturedOptions.runValidators, true);
  } finally {
    await closeServer(server);
  }
});



// Vendor location statistics tests.

test("GET /api/admin/vendors/location-stats returns city-wise vendor statistics", async (t) => {
  mockAuthentication(t);

  const mockLocations = [
    {
      city: "Mumbai",
      state: "Maharashtra",
      totalRegisteredVendors: 10,
      activeVendors: 5,
      pendingApprovalVendors: 2,
      suspendedVendors: 1,
      paidVendors: 2,
      freeVendors: 8,
      expiredSubscriptionVendors: 1,
    },
    {
      city: "Pune",
      state: "Maharashtra",
      totalRegisteredVendors: 4,
      activeVendors: 3,
      pendingApprovalVendors: 1,
      suspendedVendors: 0,
      paidVendors: 1,
      freeVendors: 3,
      expiredSubscriptionVendors: 1,
    },
  ];

  let receivedPipeline;

  t.mock.method(Vendor, "aggregate", async (pipeline) => {
    receivedPipeline = pipeline;
    return mockLocations;
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/location-stats`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.equal(body.data.totalRegisteredVendors, 14);
    assert.equal(body.data.activeVendors, 8);
    assert.equal(body.data.pendingApprovalVendors, 3);
    assert.equal(body.data.suspendedVendors, 1);
    assert.equal(body.data.paidVendors, 3);
    assert.equal(body.data.freeVendors, 11);
    assert.equal(body.data.expiredSubscriptionVendors, 2);
    assert.equal(body.data.totalLocations, 2);
    assert.equal(body.data.paidVendorCountAvailable, false);

    assert.deepEqual(body.data.locations, mockLocations);

    assert.ok(Array.isArray(receivedPipeline));
    assert.ok(
      receivedPipeline.some((stage) => stage.$match?.deletedAt === null),
      "Aggregation should exclude soft-deleted vendors"
    );
    assert.ok(
      receivedPipeline.some((stage) => stage.$lookup),
      "Aggregation should include vendor subscription data"
    );
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/location-stats returns zero metrics when no vendors exist", async (t) => {
  mockAuthentication(t);

  t.mock.method(Vendor, "aggregate", async () => []);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/location-stats`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.equal(body.data.totalRegisteredVendors, 0);
    assert.equal(body.data.activeVendors, 0);
    assert.equal(body.data.pendingApprovalVendors, 0);
    assert.equal(body.data.suspendedVendors, 0);
    assert.equal(body.data.paidVendors, 0);
    assert.equal(body.data.freeVendors, 0);
    assert.equal(body.data.expiredSubscriptionVendors, 0);
    assert.equal(body.data.totalLocations, 0);
    assert.equal(body.data.paidVendorCountAvailable, false);

    assert.deepEqual(body.data.locations, []);
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/location-stats returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/location-stats`
    );

    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/location-stats returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/location-stats`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});


test("GET /api/admin/vendors/export returns downloadable CSV with vendor data", async (t) => {
  mockAuthentication(t);

  const vendor = {
    publicVendorId: "VEN-001",
    businessName: "Test Events",
    userId: {
      fullName: "Test Vendor",
      phoneNumber: "+919876543210",
      email: "test@example.com",
    },
    location: {
      city: "Mumbai",
      state: "Maharashtra",
    },
    approvalStatus: "approved",
    isActive: true,
    createdAt: new Date("2026-12-01T10:00:00.000Z"),
  };

  t.mock.method(Vendor, "find", () => createQuery([vendor]));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/export`,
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
      /attachment; filename="vendors-export\.csv"/
    );

    assert.ok(csv.includes("Vendor ID"));
    assert.ok(csv.includes("Business Name"));
    assert.ok(csv.includes("Contact Name"));
    assert.ok(csv.includes("Phone Number"));
    assert.ok(csv.includes("Email"));
    assert.ok(csv.includes("City"));
    assert.ok(csv.includes("State"));
    assert.ok(csv.includes("Approval Status"));

    assert.ok(csv.includes("VEN-001"));
    assert.ok(csv.includes("Test Events"));
    assert.ok(csv.includes("Test Vendor"));
    assert.ok(csv.includes("Mumbai"));
    assert.ok(csv.includes("Maharashtra"));
    assert.ok(csv.includes("approved"));
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/export applies vendor filters", async (t) => {
  mockAuthentication(t);

  let receivedFilter;

  t.mock.method(Vendor, "find", (filter) => {
    receivedFilter = filter;
    return createQuery([]);
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/export?status=approved&city=Mumbai&state=Maharashtra&isActive=true`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    assert.equal(response.status, 200);
    assert.equal(receivedFilter.deletedAt, null);
    assert.equal(receivedFilter.approvalStatus, "approved");
    assert.equal(receivedFilter["location.city"].$regex, "Mumbai");
    assert.equal(receivedFilter["location.state"].$regex, "Maharashtra");
    assert.equal(receivedFilter.isActive, true);
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/export returns 400 for invalid status", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/export?status=unknown`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/export returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/export`
    );

    assert.equal(response.status, 401);
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/export returns 403 for a customer", async (t) => {
  mockAuthentication(t, "customer");

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/export`,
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

test("GET /api/admin/vendors/export protects CSV cells against formula injection", async (t) => {
  mockAuthentication(t);

  const vendor = {
    publicVendorId: "VEN-002",
    businessName: "=2+2",
    userId: {
      fullName: "Test Vendor",
      phoneNumber: "1234567890",
      email: "test@example.com",
    },
    location: {
      city: "Pune",
      state: "Maharashtra",
    },
    approvalStatus: "pending",
    isActive: false,
    createdAt: new Date("2026-12-01T10:00:00.000Z"),
  };

  t.mock.method(Vendor, "find", () => createQuery([vendor]));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/export`,
      {
        headers: {
          Authorization: "Bearer valid-test-token",
        },
      }
    );

    const csv = await response.text();

    assert.equal(response.status, 200);
    assert.ok(csv.includes("\"'=2+2\""));
  } finally {
    await closeServer(server);
  }
});


test("GET /api/admin/vendors/:id includes onboarding documents", async (t) => {
  mockAuthentication(t);

  const onboardingUserId = "507f1f77bcf86cd799439022";
  const onboarding = {
  businessName: "Royal Events",
  documents: {
    pan: {
      publicId: "harevent/vendors/documents/pan/test-pan",
      secureUrl: "",
      status: "pending",
    },
    gst: {
      publicId: "harevent/vendors/documents/gst/test-gst",
      secureUrl: "",
      status: "approved",
    },
    businessLicense: { status: "not_submitted" },
  },
};

  t.mock.method(Vendor, "findOne", () =>
    createQuery({ _id: vendorId, userId: onboardingUserId }),
  );

  t.mock.method(VendorOnboarding, "findOne", () =>
    createQuery(onboarding),
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}`,
      { headers: { Authorization: "Bearer valid-test-token" } },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.data.onboarding.businessName, "Royal Events");
    assert.equal(body.data.onboarding.documents.pan.status, "pending");
    assert.equal(
  Object.hasOwn(body.data.onboarding.documents.pan, "publicId"),
  false,
);
assert.equal(
  Object.hasOwn(body.data.onboarding.documents.pan, "secureUrl"),
  false,
);
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/vendors/:id/documents/pan/review rejects without a reason", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/documents/pan/review`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "rejected" }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.message, "Rejection reason is required.");
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/vendors/:id/documents/pan/review approves a pending document", async (t) => {
  mockAuthentication(t);

  const onboardingUserId = "507f1f77bcf86cd799439022";
  const reviewedAt = new Date();

 const approvedDocument = {
  publicId: "harevent/vendors/documents/pan/test-pan",
  secureUrl: "",
  status: "approved",
  rejectionReason: "",
  reviewedAt,
};

  t.mock.method(Vendor, "findOne", () => ({
    select: () => Promise.resolve({ userId: onboardingUserId }),
  }));

  t.mock.method(VendorOnboarding, "findOneAndUpdate", (filter, update, options) => {
    assert.equal(filter.userId, onboardingUserId);
    assert.equal(filter["documents.pan.status"], "pending");
assert.deepEqual(filter["documents.pan.publicId"], {
  $exists: true,
  $nin: ["", null],
});
    assert.equal(update.$set["documents.pan.status"], "approved");
    assert.equal(update.$set["documents.pan.rejectionReason"], "");
    assert.ok(update.$set["documents.pan.reviewedAt"] instanceof Date);
    assert.equal(options.new, true);
    assert.equal(options.runValidators, true);

    return {
      select: () =>
        Promise.resolve({
          documents: { pan: approvedDocument },
        }),
    };
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/documents/pan/review`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "approved" }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, "approved");
    assert.equal(body.data.rejectionReason, "");
    assert.ok(body.data.reviewedAt);
  } finally {
    await closeServer(server);
  }
});

test("PATCH /api/admin/vendors/:id/documents/gst/review rejects a pending document with a reason", async (t) => {
  mockAuthentication(t);

  const onboardingUserId = "507f1f77bcf86cd799439022";

  const rejectedDocument = {
    status: "rejected",
    secureUrl: "https://example.com/gst",
    rejectionReason: "Document is unclear.",
    reviewedAt: new Date(),
  };

  t.mock.method(Vendor, "findOne", () => ({
    select: () => Promise.resolve({ userId: onboardingUserId }),
  }));

  t.mock.method(VendorOnboarding, "findOneAndUpdate", (filter, update) => {
    assert.equal(filter.userId, onboardingUserId);
    assert.equal(filter["documents.gst.status"], "pending");
    assert.equal(update.$set["documents.gst.status"], "rejected");
    assert.equal(
      update.$set["documents.gst.rejectionReason"],
      "Document is unclear.",
    );

    return {
      select: () =>
        Promise.resolve({
          documents: { gst: rejectedDocument },
        }),
    };
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/documents/gst/review`,
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer valid-test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "rejected",
          rejectionReason: "  Document is unclear.  ",
        }),
      },
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, "rejected");
    assert.equal(body.data.rejectionReason, "Document is unclear.");
    assert.ok(body.data.reviewedAt);
  } finally {
    await closeServer(server);
  }
});


test("GET /api/admin/vendors/:id/documents/pan/view redirects to a temporary authenticated Cloudinary URL", async (t) => {
  mockAuthentication(t);

  const onboardingUserId = "507f1f77bcf86cd799439022";
  const publicId = "harevent/vendors/documents/pan/test-pan";
  const downloadUrl = "https://res.cloudinary.com/test/private-download";

  t.mock.method(Vendor, "findOne", (filter) => {
    assert.equal(String(filter._id), vendorId);
    assert.equal(filter.deletedAt, null);

    return {
      select: () => Promise.resolve({ userId: onboardingUserId }),
    };
  });

  t.mock.method(VendorOnboarding, "findOne", (filter) => {
    assert.equal(String(filter.userId), onboardingUserId);

    return {
      select: () =>
        Promise.resolve({
          documents: {
            pan: { publicId },
          },
        }),
    };
  });

  const startedAt = Math.floor(Date.now() / 1000);
  let cloudinaryArguments;

  t.mock.method(
    cloudinary.utils,
    "private_download_url",
    (...args) => {
      cloudinaryArguments = args;
      return downloadUrl;
    },
  );

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/documents/pan/view`,
      {
        headers: { Authorization: "Bearer valid-test-token" },
        redirect: "manual",
      },
    );

    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), downloadUrl);

    assert.equal(cloudinaryArguments[0], publicId);
    assert.equal(cloudinaryArguments[1], "pdf");

    const options = cloudinaryArguments[2];

    assert.equal(options.resource_type, "raw");
    assert.equal(options.type, "authenticated");
    assert.equal(options.attachment, false);
    assert.ok(options.expires_at >= startedAt + 120);
    assert.ok(
      options.expires_at <= Math.floor(Date.now() / 1000) + 120,
    );
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/:id/documents/pan/view returns 404 when the document is missing", async (t) => {
  mockAuthentication(t);

  const onboardingUserId = "507f1f77bcf86cd799439022";

  t.mock.method(Vendor, "findOne", () => ({
    select: () => Promise.resolve({ userId: onboardingUserId }),
  }));

  t.mock.method(VendorOnboarding, "findOne", () => ({
    select: () =>
      Promise.resolve({
        documents: {
          pan: {
            status: "not_submitted",
            publicId: "",
          },
        },
      }),
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/documents/pan/view`,
      {
        headers: { Authorization: "Bearer valid-test-token" },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.message, "Document not found.");
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/:id/documents/:documentType/view rejects an invalid document type", async (t) => {
  mockAuthentication(t);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/documents/invalid/view`,
      {
        headers: { Authorization: "Bearer valid-test-token" },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.message, "Invalid document type.");
  } finally {
    await closeServer(server);
  }
});

test("GET /api/admin/vendors/:id/documents/pan/view returns 404 when the vendor does not exist", async (t) => {
  mockAuthentication(t);

  t.mock.method(Vendor, "findOne", () => ({
    select: () => Promise.resolve(null),
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/vendors/${vendorId}/documents/pan/view`,
      {
        headers: { Authorization: "Bearer valid-test-token" },
      },
    );

    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.message, "Vendor not found.");
  } finally {
    await closeServer(server);
  }
});
