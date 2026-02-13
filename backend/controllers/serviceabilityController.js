// ──────────────────────────────────────────────
// Serviceability Controller
// Phase 1: Static pincode CRUD (admin)
// Phase 2: Radius-based check  (customer)
// ──────────────────────────────────────────────
const ServiceablePincode = require("../models/ServiceablePincode");
const Warehouse = require("../models/Warehouse");
const {
  haversineDistance,
  estimateDeliveryDays,
  geocodePincode,
} = require("../utils/distance");

// ═══════════════════════════════════════════════
//  ADMIN – CRUD for serviceable pincodes
// ═══════════════════════════════════════════════

/**
 * POST /api/serviceability/add
 * Add a new serviceable pincode (admin only).
 */
const addPincode = async (req, res) => {
  try {
    const { pincode, city, state, deliveryDays, codAvailable, isActive } = req.body;

    if (!pincode || !city || !state || !deliveryDays) {
      return res.status(400).json({
        message: "pincode, city, state, and deliveryDays are required",
      });
    }
    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({ message: "Pincode must be a 6-digit number" });
    }

    const exists = await ServiceablePincode.findOne({ pincode });
    if (exists) {
      return res.status(409).json({ message: "Pincode already exists" });
    }

    const entry = await ServiceablePincode.create({
      pincode,
      city,
      state,
      deliveryDays,
      codAvailable: codAvailable !== undefined ? codAvailable : true,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({ message: "Pincode added", data: entry });
  } catch (error) {
    console.error("addPincode error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * PUT /api/serviceability/update/:id
 * Update an existing serviceable pincode (admin only).
 */
const updatePincode = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Prevent duplicate pincode on update
    if (updates.pincode) {
      const dup = await ServiceablePincode.findOne({
        pincode: updates.pincode,
        _id: { $ne: id },
      });
      if (dup) {
        return res.status(409).json({ message: "Pincode already exists" });
      }
    }

    const entry = await ServiceablePincode.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!entry) {
      return res.status(404).json({ message: "Pincode entry not found" });
    }

    res.status(200).json({ message: "Pincode updated", data: entry });
  } catch (error) {
    console.error("updatePincode error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * DELETE /api/serviceability/delete/:id
 * Delete a serviceable pincode (admin only).
 */
const deletePincode = async (req, res) => {
  try {
    const entry = await ServiceablePincode.findByIdAndDelete(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: "Pincode entry not found" });
    }
    res.status(200).json({ message: "Pincode deleted" });
  } catch (error) {
    console.error("deletePincode error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/serviceability/list
 * List all serviceable pincodes (admin).
 */
const listPincodes = async (req, res) => {
  try {
    const pincodes = await ServiceablePincode.find().sort({ pincode: 1 });
    res.status(200).json(pincodes);
  } catch (error) {
    console.error("listPincodes error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ═══════════════════════════════════════════════
//  CUSTOMER – check pincode serviceability
// ═══════════════════════════════════════════════

/**
 * POST /api/serviceability/check
 * Two-phase pincode check:
 *   Phase 1 – static lookup
 *   Phase 2 – radius-based distance calculation
 */
const checkPincode = async (req, res) => {
  try {
    const { pincode } = req.body;

    if (!pincode) {
      return res.status(400).json({ message: "Pincode is required" });
    }
    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({ message: "Pincode must be a 6-digit number" });
    }

    // ── Phase 1: Static lookup ──
    const staticEntry = await ServiceablePincode.findOne({ pincode });
    if (staticEntry) {
      if (!staticEntry.isActive) {
        return res.status(200).json({
          serviceable: false,
          source: "static",
          message: "Currently we do not deliver to this location.",
        });
      }
      return res.status(200).json({
        serviceable: true,
        source: "static",
        pincode: staticEntry.pincode,
        city: staticEntry.city,
        state: staticEntry.state,
        deliveryDays: staticEntry.deliveryDays,
        codAvailable: staticEntry.codAvailable,
        message: `Delivery available! Estimated ${staticEntry.deliveryDays} day(s).`,
      });
    }

    // ── Phase 2: Radius-based calculation ──
    const warehouses = await Warehouse.find({ isActive: true });
    if (warehouses.length === 0) {
      return res.status(200).json({
        serviceable: false,
        source: "none",
        message: "Currently we do not deliver to this location.",
      });
    }

    // Geocode the customer pincode
    const coords = await geocodePincode(pincode);
    if (!coords) {
      return res.status(200).json({
        serviceable: false,
        source: "geocode_fail",
        message: "Currently we do not deliver to this location.",
      });
    }

    // Find nearest serviceable warehouse
    let bestMatch = null;

    for (const wh of warehouses) {
      const dist = haversineDistance(
        wh.latitude,
        wh.longitude,
        coords.lat,
        coords.lon
      );
      const days = estimateDeliveryDays(dist, wh.maxServiceRadius);

      if (days !== null) {
        if (!bestMatch || dist < bestMatch.distance) {
          bestMatch = {
            warehouseName: wh.name,
            distance: dist,
            deliveryDays: days,
            codAvailable: true,
          };
        }
      }
    }

    if (bestMatch) {
      return res.status(200).json({
        serviceable: true,
        source: "radius",
        pincode,
        distance: bestMatch.distance,
        warehouseName: bestMatch.warehouseName,
        deliveryDays: bestMatch.deliveryDays,
        codAvailable: bestMatch.codAvailable,
        message: `Delivery available! Estimated ${bestMatch.deliveryDays} day(s). (${bestMatch.distance} km from warehouse)`,
      });
    }

    return res.status(200).json({
      serviceable: false,
      source: "radius",
      message: "Currently we do not deliver to this location.",
    });
  } catch (error) {
    console.error("checkPincode error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ═══════════════════════════════════════════════
//  ADMIN – Warehouse management
// ═══════════════════════════════════════════════

/**
 * GET /api/serviceability/warehouses
 */
const listWarehouses = async (_req, res) => {
  try {
    const warehouses = await Warehouse.find().sort({ name: 1 });
    res.status(200).json(warehouses);
  } catch (error) {
    console.error("listWarehouses error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * POST /api/serviceability/warehouses
 */
const addWarehouse = async (req, res) => {
  try {
    const { name, pincode, city, state, latitude, longitude, maxServiceRadius } = req.body;
    if (!name || !pincode || latitude == null || longitude == null) {
      return res
        .status(400)
        .json({ message: "name, pincode, latitude, and longitude are required" });
    }
    const warehouse = await Warehouse.create({
      name,
      pincode,
      city,
      state,
      latitude,
      longitude,
      maxServiceRadius: maxServiceRadius || 80,
    });
    res.status(201).json({ message: "Warehouse added", data: warehouse });
  } catch (error) {
    console.error("addWarehouse error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * PUT /api/serviceability/warehouses/:id
 */
const updateWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!warehouse) {
      return res.status(404).json({ message: "Warehouse not found" });
    }
    res.status(200).json({ message: "Warehouse updated", data: warehouse });
  } catch (error) {
    console.error("updateWarehouse error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * DELETE /api/serviceability/warehouses/:id
 */
const deleteWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findByIdAndDelete(req.params.id);
    if (!warehouse) {
      return res.status(404).json({ message: "Warehouse not found" });
    }
    res.status(200).json({ message: "Warehouse deleted" });
  } catch (error) {
    console.error("deleteWarehouse error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  // Admin – pincodes
  addPincode,
  updatePincode,
  deletePincode,
  listPincodes,
  // Customer
  checkPincode,
  // Admin – warehouses
  listWarehouses,
  addWarehouse,
  updateWarehouse,
  deleteWarehouse,
};
