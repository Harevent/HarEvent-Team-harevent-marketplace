
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  vendorBookingSchema
} = require("../validators/vendorBookingValidator");

test("valid booked date is accepted and converted to UTC date", () => {
  const result = vendorBookingSchema.safeParse({
    bookedDate: "2026-12-15"
  });

  assert.equal(result.success, true);
  assert.equal(result.data.bookedDate.toISOString(), "2026-12-15T00:00:00.000Z");
});

test("missing booked date is rejected", () => {
  const result = vendorBookingSchema.safeParse({});

  assert.equal(result.success, false);
});

test("invalid date format is rejected", () => {
  const result = vendorBookingSchema.safeParse({
    bookedDate: "15-12-2026"
  });

  assert.equal(result.success, false);
});

test("impossible calendar date is rejected", () => {
  const result = vendorBookingSchema.safeParse({
    bookedDate: "2026-02-30"
  });

  assert.equal(result.success, false);
});

test("extra customer or vendor details are rejected", () => {
  const result = vendorBookingSchema.safeParse({
    bookedDate: "2026-12-15",
    customerId: "untrusted-customer",
    vendorId: "untrusted-vendor"
  });

  assert.equal(result.success, false);
});

test("empty booked date is rejected", () => {
  const result = vendorBookingSchema.safeParse({
    bookedDate: ""
  });

  assert.equal(result.success, false);
});
