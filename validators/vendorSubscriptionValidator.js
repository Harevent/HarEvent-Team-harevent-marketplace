
const { z } = require("zod");

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

const uniqueIds = (ids) => new Set(ids).size === ids.length;

const vendorSubscriptionSchema = z.strictObject({
  planId: objectIdSchema,

  selectedCategoryIds: z
    .array(objectIdSchema)
    .min(1, "Select at least one vendor category")
    .refine(
      uniqueIds,
      "Duplicate vendor categories are not allowed",
    ),
});

module.exports = {
  vendorSubscriptionSchema,
};
