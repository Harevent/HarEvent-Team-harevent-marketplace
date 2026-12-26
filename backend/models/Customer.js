const mongoose = require("mongoose");
const Counter = require("./Counter");

const customerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    publicCustomerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    profileImageUrl: {
      type: String,
      trim: true,
      default: "",
    },

    city: {
      type: String,
      trim: true,
      default: "",
    },
<<<<<<< HEAD
=======
    cityCode: {
      type: String,
      trim: true,
      default: "",
    },
>>>>>>> origin/deployment

    district: {
      type: String,
      trim: true,
      default: "",
    },
<<<<<<< HEAD
=======
    districtCode: {
      type: String,
      trim: true,
      default: "",
    },
>>>>>>> origin/deployment

    state: {
      type: String,
      trim: true,
      default: "",
    },
<<<<<<< HEAD
=======
    stateCode: {
      type: String,
      trim: true,
      default: "",
    },
>>>>>>> origin/deployment
  },
  { timestamps: true },
);

customerSchema.pre("validate", async function () {
  if (!this.isNew || this.publicCustomerId) return;

  const counter = await Counter.findOneAndUpdate(
    { _id: "customer" },
    { $inc: { sequence: 1 } },
    { new: true, upsert: true },
  );

  this.publicCustomerId = `HEC${String(counter.sequence).padStart(2, "0")}`;
});

customerSchema.index({ city: 1, state: 1 });

module.exports = mongoose.model("Customer", customerSchema);
