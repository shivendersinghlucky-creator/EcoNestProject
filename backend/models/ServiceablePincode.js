// ──────────────────────────────────────────────
// ServiceablePincode Model – PHASE 1
// Static pincode-based delivery serviceability
// ──────────────────────────────────────────────
const mongoose = require("mongoose");

const serviceablePincodeSchema = new mongoose.Schema(
  {
    pincode: {
      type: String,
      required: [true, "Pincode is required"],
      unique: true,
      trim: true,
      match: [/^\d{6}$/, "Pincode must be a 6-digit number"],
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },
    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    deliveryDays: {
      type: Number,
      required: [true, "Delivery days estimate is required"],
      min: [1, "Delivery days must be at least 1"],
    },
    codAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ServiceablePincode", serviceablePincodeSchema);
