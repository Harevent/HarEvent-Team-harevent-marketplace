
const { z } = require("zod");

const adminSubscriptionStatusSchema = z
  .strictObject({
    status: z.enum(["pending", "active", "expired", "cancelled"]),
    startsAt: z.string().datetime({ offset: true }),
    expiresAt: z.string().datetime({ offset: true }),
  })
  .refine(
    (data) => new Date(data.expiresAt) > new Date(data.startsAt),
    {
      message: "Expiry date must be after the start date",
      path: ["expiresAt"],
    },
  );

module.exports = {
  adminSubscriptionStatusSchema,
};
