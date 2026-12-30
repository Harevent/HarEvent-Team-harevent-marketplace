const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { randomInt } = require("node:crypto");

const Vendor = require("../models/Vendor");
const VendorBooking = require("../models/VendorBooking");

const {
  createVendorBooking,
  getVendorBookings,
} = require("../controllers/vendorBookingController");

const DATABASE_NAME = "harevent_test";

function createMockResponse() {
  return {
    statusCode: null,
    responseBody: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(body) {
      this.responseBody = body;
      return this;
    },
  };
}

function createMockRequest(vendorId, body = {}) {
  return {
    user: {
      vendorId,
    },
    body,
  };
}

// Connect only to the approved test database.
before(async () => {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Integration tests require NODE_ENV=test");
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing");
  }

  const databaseName = decodeURIComponent(
    new URL(uri).pathname.replace(/^\/+/, ""),
  );

  if (databaseName !== DATABASE_NAME) {
    throw new Error(
      `Unsafe database target: expected ${DATABASE_NAME}, got ${databaseName}`,
    );
  }

  await mongoose.connect(uri);

  if (mongoose.connection.name !== DATABASE_NAME) {
    await mongoose.disconnect();
    throw new Error("Connected database does not match test database");
  }

  // Ensure the unique vendor/date index exists.
  await VendorBooking.init();

  console.log(`Connected to ${DATABASE_NAME} for booking integration tests`);
});

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

test("vendor can create a booking, retrieve it, and cannot duplicate the same date", async () => {
  let createdBookingId = null;
  let vendorId = null;

  try {
    // Select an existing approved and active vendor.
    const vendor = await Vendor.findOne({
      approvalStatus: "approved",
      isActive: true,
      deletedAt: null,
    }).select("_id");

    assert.ok(
      vendor,
      "harevent_test must contain an approved active vendor",
    );

    vendorId = vendor._id;

    // Generate a random date in 2090 to avoid existing bookings.
    const bookedDate = new Date(
      Date.UTC(2090, 0, 1 + randomInt(0, 30000)),
    );

    const dateString = bookedDate.toISOString().slice(0, 10);

    // Create booking through the actual controller.
    const createReq = createMockRequest(vendorId, {
      bookedDate: dateString,
    });

    const createRes = createMockResponse();

    let createError = null;

    await createVendorBooking(createReq, createRes, (error) => {
      createError = error;
    });

    assert.equal(createError, null);
    assert.equal(createRes.statusCode, 201);
    assert.equal(createRes.responseBody.success, true);

    createdBookingId = createRes.responseBody.data._id;

    // Confirm the booking was actually saved in MongoDB.
    const savedBooking = await VendorBooking.findOne({
      _id: createdBookingId,
      vendorId,
    });

    assert.ok(savedBooking, "Booking should exist in MongoDB");

    assert.equal(
      savedBooking.bookedDate.toISOString(),
      bookedDate.toISOString(),
    );

    // Try creating the same date again.
    const duplicateReq = createMockRequest(vendorId, {
      bookedDate: dateString,
    });

    const duplicateRes = createMockResponse();

    await createVendorBooking(duplicateReq, duplicateRes, () => {});

    assert.equal(duplicateRes.statusCode, 409);
    assert.equal(duplicateRes.responseBody.success, false);

    // Retrieve bookings through the actual GET controller.
    const getReq = createMockRequest(vendorId);
    const getRes = createMockResponse();

    let getError = null;

    await getVendorBookings(getReq, getRes, (error) => {
      getError = error;
    });

    assert.equal(getError, null);
    assert.equal(getRes.statusCode, 200);
    assert.equal(getRes.responseBody.success, true);

    const retrievedBooking = getRes.responseBody.data.find(
      (booking) => String(booking._id) === String(createdBookingId),
    );

    assert.ok(
      retrievedBooking,
      "GET should return the vendor's saved booking",
    );

    console.log("Booking create, duplicate protection and retrieval verified.");
  } finally {
    // Delete only the booking created by this test.
    if (createdBookingId && vendorId) {
      await VendorBooking.deleteOne({
        _id: createdBookingId,
        vendorId,
      });
    }
  }
});
