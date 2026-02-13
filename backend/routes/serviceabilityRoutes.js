// ──────────────────────────────────────────────
// Serviceability Routes – /api/serviceability
// Admin: pincode & warehouse CRUD
// Customer: pincode check
// ──────────────────────────────────────────────
const express = require("express");
const { protect, adminOnly } = require("../middleware/auth");
const {
  addPincode,
  updatePincode,
  deletePincode,
  listPincodes,
  checkPincode,
  listWarehouses,
  addWarehouse,
  updateWarehouse,
  deleteWarehouse,
} = require("../controllers/serviceabilityController");

const router = express.Router();

// ── Customer route (any authenticated user with role customer) ──
const customerOnly = (req, res, next) => {
  if (req.user && req.user.role === "customer") return next();
  return res
    .status(403)
    .json({ message: "Access denied – only customers can check serviceability" });
};

// POST /api/serviceability/check – customer checks if pincode is serviceable
router.post("/check", protect, customerOnly, checkPincode);

// ── Admin routes – pincode management ───────────────────
router.get("/list", protect, adminOnly, listPincodes);
router.post("/add", protect, adminOnly, addPincode);
router.put("/update/:id", protect, adminOnly, updatePincode);
router.delete("/delete/:id", protect, adminOnly, deletePincode);

// ── Admin routes – warehouse management ─────────────────
router.get("/warehouses", protect, adminOnly, listWarehouses);
router.post("/warehouses", protect, adminOnly, addWarehouse);
router.put("/warehouses/:id", protect, adminOnly, updateWarehouse);
router.delete("/warehouses/:id", protect, adminOnly, deleteWarehouse);

module.exports = router;
