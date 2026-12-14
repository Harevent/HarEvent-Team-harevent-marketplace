
const { z } = require("zod");

const featuresSchema = z.strictObject({
  entitlements: z.record(z.string(), z.boolean()).optional(),
  limits: z.record(
    z.string(),
    z.number().int().nonnegative().safe(),
  ).optional(),
});

const createSubscriptionPlanSchema = z.strictObject({
  name: z.enum(["BASIC", "GOLD", "PLATINUM"]),
  priceAmount: z.number().finite().nonnegative().optional(),
  currency: z.literal("INR").default("INR"),
  billingPeriod: z.enum(["none", "monthly", "yearly"]),
  features: featuresSchema.optional(),
  isActive: z.boolean().optional(),
}).superRefine((data, ctx) => {
  if (data.name === "BASIC" && (data.priceAmount ?? 0) !== 0) {
    ctx.addIssue({
      code: "custom",
      path: ["priceAmount"],
      message: "BASIC plan must be free.",
    });
  }

  if (data.name !== "BASIC" && data.priceAmount === undefined) {
    ctx.addIssue({
      code: "custom",
      path: ["priceAmount"],
      message: "A price is required for GOLD and PLATINUM plans.",
    });
  }
});

const updateSubscriptionPlanSchema = z.strictObject({
  billingPeriod: z.enum(["none", "monthly", "yearly"]).optional(),
  features: featuresSchema.optional(),
  isActive: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided.",
});

const adminSubscriptionPlanPriceSchema = z.strictObject({
  priceAmount: z.number().finite().nonnegative(),
});

module.exports = {
  adminSubscriptionPlanPriceSchema,
  createSubscriptionPlanSchema,
  updateSubscriptionPlanSchema,
};
