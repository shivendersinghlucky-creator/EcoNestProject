// ──────────────────────────────────────────────
// Cart Routes – /api/cart
// Only authenticated customers can access these.
// ──────────────────────────────────────────────
const express = require("express");
const {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");
const { protect } = require("../middleware/auth");

const router = express.Router();

/**
 * customerOnly – blocks admin users from cart routes.
 * Must be used AFTER the protect middleware.
 */
const customerOnly = (req, res, next) => {
  if (req.user && req.user.role === "customer") {
    return next();
  }
  return res
    .status(403)
    .json({ message: "Access denied – cart is only available for customers" });
};

// All cart routes require authentication + customer role
router.use(protect, customerOnly);

router.post("/add", addToCart);
router.get("/", getCart);
router.put("/update/:productId", updateCartItem);
router.delete("/remove/:productId", removeCartItem);
router.delete("/clear", clearCart);

module.exports = router;
