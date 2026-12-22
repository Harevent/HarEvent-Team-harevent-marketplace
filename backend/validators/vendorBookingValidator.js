const { z } = require("zod");

const vendorBookingSchema = z.strictObject({
  bookedDate: z.iso
    .date({
      error: "Please provide a valid booked date in YYYY-MM-DD format",
    })
    .transform((value) => new Date(`${value}T00:00:00.000Z`)),

  status: z.enum(["blocked", "booked"]).default("blocked"),

  reason: z
    .string()
    .trim()
    .max(500, "Reason cannot exceed 500 characters")
    .optional()
    .default(""),
});

module.exports = {
  vendorBookingSchema,
};
