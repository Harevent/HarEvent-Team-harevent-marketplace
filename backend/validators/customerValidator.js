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
<<<<<<< HEAD
=======

  city: z.string().trim().min(1, "City is required"),

  cityCode: z.string().trim().min(1, "City code is required"),

  district: z.string().trim().min(1, "District is required"),

  districtCode: z.string().trim().min(1, "District code is required"),

  state: z.string().trim().min(1, "State is required"),

  stateCode: z.string().trim().min(1, "State code is required"),
>>>>>>> origin/deployment
});

module.exports = {
  customerRegistrationSchema,
};
