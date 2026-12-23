const test = require("node:test");
const assert = require("node:assert/strict");

const {
  customerRegistrationSchema,
} = require("../validators/customerValidator");

test("valid customer registration data is accepted", () => {
  const result = customerRegistrationSchema.safeParse({
    name: "Test Customer",
    email: "customer@example.com",
    password: "TestPass123!",
    phoneNumber: "+919876543210",
  });

  assert.equal(result.success, true);
});

test("missing name is rejected", () => {
  const result = customerRegistrationSchema.safeParse({
    email: "customer@example.com",
    password: "TestPass123!",
  });

  assert.equal(result.success, false);
});

test("empty name is rejected", () => {
  const result = customerRegistrationSchema.safeParse({
    name: "   ",
    password: "TestPass123!",
  });

  assert.equal(result.success, false);
});

test("invalid email is rejected", () => {
  const result = customerRegistrationSchema.safeParse({
    name: "Test Customer",
    password: "TestPass123!",
    email: "invalid-email",
  });

  assert.equal(result.success, false);
});

test("frontend cannot provide Firebase UID, phone number or role", () => {
  const result = customerRegistrationSchema.safeParse({
    name: "Test Customer",
    password: "TestPass123!",
    firebaseUid: "untrusted-uid",
    phoneNumber: "9999999999",
    role: "admin",
  });

  assert.equal(result.success, false);
});
test("missing email is rejected", () => {
  const result = customerRegistrationSchema.safeParse({
    name: "Test Customer",
    password: "TestPass123!",
    phoneNumber: "+919876543210",
  });

  assert.equal(result.success, false);
});

test("missing password is rejected", () => {
  const result = customerRegistrationSchema.safeParse({
    name: "Test Customer",
    email: "customer@example.com",
    phoneNumber: "+919876543210",
  });

  assert.equal(result.success, false);
});

test("missing phone number is rejected", () => {
  const result = customerRegistrationSchema.safeParse({
    name: "Test Customer",
    email: "customer@example.com",
    password: "TestPass123!",
  });

  assert.equal(result.success, false);
});
