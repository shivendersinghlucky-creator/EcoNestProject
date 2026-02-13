// ──────────────────────────────────────────────
// Warehouse Model – PHASE 2
// Stores warehouse locations for radius-based
// delivery serviceability calculations
// ──────────────────────────────────────────────
const mongoose = require("mongoose");

const warehouseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Warehouse name is required"],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, "Warehouse pincode is required"],
      trim: true,
      match: [/^\d{6}$/, "Pincode must be a 6-digit number"],
    },
    city: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    latitude: {
      type: Number,
      required: [true, "Latitude is required"],
    },
    longitude: {
      type: Number,
      required: [true, "Longitude is required"],
    },
    maxServiceRadius: {
      type: Number,
      required: [true, "Max service radius (km) is required"],
      min: [1, "Radius must be at least 1 km"],
      default: 80,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Warehouse", warehouseSchema);
