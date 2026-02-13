// ──────────────────────────────────────────────
// Cart Controller – add, get, update, remove, clear
// ──────────────────────────────────────────────
const Cart = require("../models/Cart");
const Product = require("../models/Product");

/**
 * POST /api/cart/add
 * Add a product to the authenticated customer's cart.
 * Body: { productId, quantity }
 */
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "productId is required" });
    }
    if (quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    // Verify product exists and has sufficient stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (product.unitsAvailable <= 0) {
      return res.status(400).json({ message: "Product is out of stock" });
    }

    // Get or create cart for this user
    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }

    // Check if product already in cart
    const existingIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    if (existingIndex > -1) {
      // Increase quantity
      const newQty = cart.items[existingIndex].quantity + quantity;
      if (newQty > product.unitsAvailable) {
        return res.status(400).json({
          message: `Only ${product.unitsAvailable} units available (you already have ${cart.items[existingIndex].quantity} in cart)`,
        });
      }
      cart.items[existingIndex].quantity = newQty;
      cart.items[existingIndex].priceAtTime = product.pricePerUnit;
    } else {
      // New item
      if (quantity > product.unitsAvailable) {
        return res.status(400).json({
          message: `Only ${product.unitsAvailable} units available`,
        });
      }
      cart.items.push({
        productId,
        quantity,
        priceAtTime: product.pricePerUnit,
      });
    }

    await cart.save();

    // Populate and return
    await cart.populate("items.productId", "name pricePerUnit unitsAvailable image");

    res.status(200).json({ message: "Product added to cart", cart });
  } catch (error) {
    console.error("addToCart error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/cart
 * Get full cart for the authenticated customer.
 */
const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id }).populate(
      "items.productId",
      "name pricePerUnit unitsAvailable image"
    );

    if (!cart) {
      return res.status(200).json({ items: [], totalItems: 0, grandTotal: 0 });
    }

    // Build response with stock warnings
    const items = cart.items
      .filter((item) => item.productId) // filter out deleted products
      .map((item) => {
        const product = item.productId;
        const stockWarning =
          item.quantity > product.unitsAvailable
            ? `Only ${product.unitsAvailable} left in stock`
            : null;
        const priceChanged = product.pricePerUnit !== item.priceAtTime;

        return {
          productId: product._id,
          name: product.name,
          image: product.image,
          pricePerUnit: product.pricePerUnit,
          priceAtTime: item.priceAtTime,
          quantity: Math.min(item.quantity, product.unitsAvailable),
          unitsAvailable: product.unitsAvailable,
          subtotal: Math.min(item.quantity, product.unitsAvailable) * product.pricePerUnit,
          stockWarning,
          priceChanged,
        };
      });

    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    const grandTotal = items.reduce((sum, i) => sum + i.subtotal, 0);

    res.status(200).json({ items, totalItems, grandTotal });
  } catch (error) {
    console.error("getCart error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * PUT /api/cart/update/:productId
 * Update quantity of a specific product in cart.
 * Body: { quantity }
 */
const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    // Verify product stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (quantity > product.unitsAvailable) {
      return res.status(400).json({
        message: `Only ${product.unitsAvailable} units available`,
      });
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Item not in cart" });
    }

    cart.items[itemIndex].quantity = quantity;
    cart.items[itemIndex].priceAtTime = product.pricePerUnit;
    await cart.save();

    await cart.populate("items.productId", "name pricePerUnit unitsAvailable image");

    res.status(200).json({ message: "Cart updated", cart });
  } catch (error) {
    console.error("updateCartItem error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * DELETE /api/cart/remove/:productId
 * Remove a specific product from cart.
 */
const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const originalLength = cart.items.length;
    cart.items = cart.items.filter(
      (item) => item.productId.toString() !== productId
    );

    if (cart.items.length === originalLength) {
      return res.status(404).json({ message: "Item not in cart" });
    }

    await cart.save();
    res.status(200).json({ message: "Item removed from cart" });
  } catch (error) {
    console.error("removeCartItem error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * DELETE /api/cart/clear
 * Remove all items from cart.
 */
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(200).json({ message: "Cart is already empty" });
    }

    cart.items = [];
    await cart.save();

    res.status(200).json({ message: "Cart cleared" });
  } catch (error) {
    console.error("clearCart error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { addToCart, getCart, updateCartItem, removeCartItem, clearCart };
