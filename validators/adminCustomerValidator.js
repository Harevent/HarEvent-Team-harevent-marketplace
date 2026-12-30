const { z } = require("zod");

const adminCustomerUpdateSchema = z
  .strictObject({
    fullName: z
      .string()
      .trim()
      .min(1, "Full name cannot be empty")
      .optional(),

    city: z
      .string()
      .trim()
      .min(1, "City cannot be empty")
      .optional(),

    state: z
      .string()
      .trim()
      .optional(),

    profileImageUrl: z
      .string()
      .trim()
      .url("Please provide a valid profile image URL")
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one editable field is required",
    }
  );

module.exports = {
  adminCustomerUpdateSchema,
};
