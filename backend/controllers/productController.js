// ──────────────────────────────────────────────
// Product Controller – CRUD operations for products
// ──────────────────────────────────────────────
const { validationResult } = require("express-validator");
const Product = require("../models/Product");
const fs = require("fs");
const path = require("path");

/**
 * GET /api/products
 * Fetch all products (accessible to any authenticated user).
 * Supports optional ?search= query param for name filtering.
 */
const getProducts = async (req, res) => {
  try {
    const { search } = req.query;
    let filter = {};

    // If a search term is provided, do a case-insensitive name match
    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .populate("createdBy", "name email");

    res.json(products);
  } catch (error) {
    console.error("getProducts error:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

/**
 * GET /api/products/:id
 * Fetch a single product by ID.
 */
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    console.error("getProductById error:", error);
    res.status(500).json({ message: "Failed to fetch product" });
  }
};

/**
 * POST /api/products
 * Create a new product (admin only).
 */
const createProduct = async (req, res) => {
  // Validate inputs
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, unitsAvailable, pricePerUnit } = req.body;

    // Ensure an image file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: "Product image is required" });
    }

    const product = await Product.create({
      name,
      unitsAvailable: Number(unitsAvailable),
      pricePerUnit: Number(pricePerUnit),
      image: `/uploads/${req.file.filename}`,
      createdBy: req.user._id,
    });

    res.status(201).json(product);
  } catch (error) {
    console.error("createProduct error:", error);
    res.status(500).json({ message: "Failed to create product" });
  }
};

/**
 * PUT /api/products/:id
 * Update an existing product (admin only).
 */
const updateProduct = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Update fields
    product.name = req.body.name ?? product.name;
    product.unitsAvailable =
      req.body.unitsAvailable != null
        ? Number(req.body.unitsAvailable)
        : product.unitsAvailable;
    product.pricePerUnit =
      req.body.pricePerUnit != null
        ? Number(req.body.pricePerUnit)
        : product.pricePerUnit;

    // If a new image was uploaded, replace the old one
    if (req.file) {
      // Delete old image file if it exists
      const oldPath = path.join(__dirname, "..", product.image);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
      product.image = `/uploads/${req.file.filename}`;
    }

    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    console.error("updateProduct error:", error);
    res.status(500).json({ message: "Failed to update product" });
  }
};

/**
 * DELETE /api/products/:id
 * Remove a product (admin only).
 */
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Delete image file
    const imgPath = path.join(__dirname, "..", product.image);
    if (fs.existsSync(imgPath)) {
      fs.unlinkSync(imgPath);
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("deleteProduct error:", error);
    res.status(500).json({ message: "Failed to delete product" });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
