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
const VendorService = require("../models/VendorService");

const app = require("../app");

const USER_ID = "507f1f77bcf86cd799439012";
const VENDOR_ID = "507f1f77bcf86cd799439014";
const CATEGORY_ID = "507f1f77bcf86cd799439015";
const SERVICE_ID = "507f1f77bcf86cd799439016";
const OTHER_SERVICE_ID = "507f1f77bcf86cd799439017";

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

function mockVendorServiceAuthentication(t, vendorDocument) {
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
    // Authentication middleware lookup.
    if (!Object.hasOwn(filter, "deletedAt")) {
      return vendorDocument;
    }

    // GET controller lookup requires a chainable query.
    if (vendorDocument.queryResult && filter.deletedAt === null) {
      return {
        select() {
          return this;
        },
        lean: async () => vendorDocument,
      };
    }

    // PUT controller lookup returns a document with save().
    return vendorDocument;
  });
}

// 1. Unauthenticated vendor cannot fetch services.
test("GET /api/vendor/dashboard/services returns 401 without authentication", async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/dashboard/services`);

    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.success, false);
  } finally {
    await closeServer(server);
  }
});

// 2. Vendor can fetch services belonging to their categories.
test("GET /api/vendor/dashboard/services returns available and selected services", async (t) => {
  const services = [
    {
      _id: SERVICE_ID,
      name: "Wedding Photography",
      slug: "wedding-photography",
      categoryId: {
        _id: CATEGORY_ID,
        name: "Photographers",
        slug: "photographers",
      },
      description: "",
      sortOrder: 1,
    },
  ];

  const vendorDocument = {
    _id: VENDOR_ID,
    userId: USER_ID,
    categoryIds: [CATEGORY_ID],
    selectedVendorServiceIds: [SERVICE_ID],
    customServices: ["Wedding Planning", "Birthday Decoration"],
    deletedAt: null,
    queryResult: true,
  };

  mockVendorServiceAuthentication(t, vendorDocument);

  let capturedFilter;

  t.mock.method(VendorService, "find", (filter) => {
    capturedFilter = filter;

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
      lean: async () => services,
    };
  });

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/dashboard/services`, {
      headers: {
        Authorization: "Bearer valid-test-token",
      },
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    assert.equal(body.data.services.length, 1);
    assert.equal(body.data.services[0].name, "Wedding Photography");

    assert.deepEqual(body.data.selectedVendorServiceIds, [SERVICE_ID]);
    assert.deepEqual(body.data.customServices, [
      {
        name: "Wedding Planning",
        showOnCustomerPage: true,
      },
      {
        name: "Birthday Decoration",
        showOnCustomerPage: true,
      },
    ]);
    assert.deepEqual(capturedFilter, {
      categoryId: { $in: [CATEGORY_ID] },
      isActive: true,
    });
  } finally {
    await closeServer(server);
  }
});

// 3. Vendor can save catalog and custom service selections.
test("PUT /api/vendor/dashboard/services saves valid service selections", async (t) => {
  const vendorDocument = {
    _id: VENDOR_ID,
    userId: USER_ID,
    categoryIds: [CATEGORY_ID],
    selectedVendorServiceIds: [],
    customServices: [],
    deletedAt: null,
    save: async function () {
      this.saved = true;
    },
  };

  mockVendorServiceAuthentication(t, vendorDocument);

  t.mock.method(VendorService, "find", () => ({
    select: async () => [{ _id: SERVICE_ID }],
  }));

  const customServices = [
    " Wedding Planning ",
    "Birthday Decoration",
    "Wedding Planning",
  ];

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/dashboard/services`, {
      method: "PUT",
      headers: {
        Authorization: "Bearer valid-test-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        serviceIds: [SERVICE_ID],
        customServices,
      }),
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    // Verify catalog services.
    assert.deepEqual(body.data.selectedVendorServiceIds, [SERVICE_ID]);
    assert.deepEqual(vendorDocument.selectedVendorServiceIds, [SERVICE_ID]);

    // Verify custom services are saved.
    assert.deepEqual(vendorDocument.customServices, [
      {
        name: "Wedding Planning",
        showOnCustomerPage: true,
      },
      {
        name: "Birthday Decoration",
        showOnCustomerPage: true,
      },
    ]);

    // Verify document was saved.
    assert.equal(vendorDocument.saved, true);
  } finally {
    await closeServer(server);
  }
});

// 4. Vendor cannot select a service from another category.
test("PUT /api/vendor/dashboard/services rejects services outside vendor categories", async (t) => {
  const vendorDocument = {
    _id: VENDOR_ID,
    userId: USER_ID,
    categoryIds: [CATEGORY_ID],
    selectedVendorServiceIds: [],
    deletedAt: null,
    save: async function () {
      this.saved = true;
    },
  };

  mockVendorServiceAuthentication(t, vendorDocument);

  t.mock.method(VendorService, "find", () => ({
    select: async () => [],
  }));

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/dashboard/services`, {
      method: "PUT",
      headers: {
        Authorization: "Bearer valid-test-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        serviceIds: [OTHER_SERVICE_ID],
      }),
    });

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);

    assert.equal(
      body.message,
      "One or more services are invalid, inactive, or do not belong to your categories.",
    );

    assert.equal(vendorDocument.saved, undefined);
  } finally {
    await closeServer(server);
  }
});

// 5. Duplicate service selections are rejected.
test("PUT /api/vendor/dashboard/services rejects duplicate service IDs", async (t) => {
  const vendorDocument = {
    _id: VENDOR_ID,
    userId: USER_ID,
    categoryIds: [CATEGORY_ID],
    selectedVendorServiceIds: [],
    deletedAt: null,
  };

  mockVendorServiceAuthentication(t, vendorDocument);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/dashboard/services`, {
      method: "PUT",
      headers: {
        Authorization: "Bearer valid-test-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        serviceIds: [SERVICE_ID, SERVICE_ID],
      }),
    });

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.message, "Duplicate service IDs are not allowed.");
  } finally {
    await closeServer(server);
  }
});

// 6. Custom service names shorter than 3 characters are rejected.
test("PUT /api/vendor/dashboard/services rejects invalid custom service names", async (t) => {
  const vendorDocument = {
    _id: VENDOR_ID,
    userId: USER_ID,
    categoryIds: [CATEGORY_ID],
    selectedVendorServiceIds: [],
    customServices: [],
    deletedAt: null,
    save: async function () {
      this.saved = true;
    },
  };

  mockVendorServiceAuthentication(t, vendorDocument);

  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/vendor/dashboard/services`, {
      method: "PUT",
      headers: {
        Authorization: "Bearer valid-test-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        serviceIds: [],
        customServices: ["AB"],
      }),
    });

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);

    assert.equal(
      body.message,
      "Custom service names must be at least 3 characters.",
    );

    assert.equal(vendorDocument.saved, undefined);
  } finally {
    await closeServer(server);
  }
});
