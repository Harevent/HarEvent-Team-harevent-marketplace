const { z } = require("zod");

const customerRegistrationSchema = z.strictObject({
  name: z.string().trim().min(1, "Name is required"),

  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please provide a valid email address"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must not exceed 128 characters"),

  phoneNumber: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(
      /^\+[1-9]\d{7,14}$/,
      "Please provide a valid phone number in international format",
    ),
});

module.exports = {
  customerRegistrationSchema,
};
