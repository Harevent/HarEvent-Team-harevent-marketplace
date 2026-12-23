const Counter = require("../models/Counter");

async function generatePublicId(prefix) {
  const counter = await Counter.findOneAndUpdate(
    { _id: prefix },
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
    },
  );

  return `${prefix}-${String(counter.sequence).padStart(3, "0")}`;
}

module.exports = generatePublicId;
