// ──────────────────────────────────────────────
// Address Routes – customer only
// ──────────────────────────────────────────────
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { validateAddress } = require("../middleware/addressValidation");
const {
  addAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefault,
} = require("../controllers/addressController");

// All routes require logged-in customer
const customerOnly = (req, res, next) => {
  if (req.user.role !== "customer")
    return res.status(403).json({ message: "Customers only" });
  next();
};

router.use(protect, customerOnly);

router.post("/add", validateAddress, addAddress);
router.get("/", getAddresses);
router.get("/:id", getAddressById);
router.put("/update/:id", validateAddress, updateAddress);
router.delete("/delete/:id", deleteAddress);
router.put("/set-default/:id", setDefault);

module.exports = router;
