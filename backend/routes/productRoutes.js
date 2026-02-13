// ──────────────────────────────────────────────
// Product Routes – /api/products
// ──────────────────────────────────────────────
const express = require("express");
const { body } = require("express-validator");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, adminOnly } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

// ── Public-ish routes (still need auth) ─────────────────
// GET  /api/products         – list all (with optional ?search=)
// GET  /api/products/:id     – single product
router.get("/", protect, getProducts);
router.get("/:id", protect, getProductById);

// ── Admin-only routes ───────────────────────────────────
// POST   /api/products       – create product
router.post(
  "/",
  protect,
  adminOnly,
  upload.single("image"),
  [
    body("name").notEmpty().withMessage("Product name is required"),
    body("unitsAvailable")
      .notEmpty()
      .withMessage("Units available is required")
      .isNumeric()
      .withMessage("Units must be a number"),
    body("pricePerUnit")
      .notEmpty()
      .withMessage("Price per unit is required")
      .isNumeric()
      .withMessage("Price must be a number"),
  ],
  createProduct
);

// PUT    /api/products/:id   – update product
router.put(
  "/:id",
  protect,
  adminOnly,
  upload.single("image"),
  [
    body("name").optional().notEmpty().withMessage("Product name cannot be empty"),
    body("unitsAvailable")
      .optional()
      .isNumeric()
      .withMessage("Units must be a number"),
    body("pricePerUnit")
      .optional()
      .isNumeric()
      .withMessage("Price must be a number"),
  ],
  updateProduct
);

// DELETE /api/products/:id   – delete product
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;
