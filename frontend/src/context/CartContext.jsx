// ──────────────────────────────────────────────
// Cart Context – global cart state for customers
// Provides cart items, count, and cart actions
// ──────────────────────────────────────────────
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import {
  getCart as fetchCart,
  addToCart as apiAddToCart,
  updateCartItem as apiUpdateCartItem,
  removeCartItem as apiRemoveCartItem,
  clearCart as apiClearCart,
} from "../services/api";

const CartContext = createContext(null);

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [cartLoading, setCartLoading] = useState(false);

  const isCustomer = user && user.role === "customer";

  // Load cart from server
  const loadCart = useCallback(async () => {
    if (!isCustomer) {
      setCartItems([]);
      setTotalItems(0);
      setGrandTotal(0);
      return;
    }
    try {
      setCartLoading(true);
      const { data } = await fetchCart();
      setCartItems(data.items || []);
      setTotalItems(data.totalItems || 0);
      setGrandTotal(data.grandTotal || 0);
    } catch (err) {
      console.error("Failed to load cart:", err);
    } finally {
      setCartLoading(false);
    }
  }, [isCustomer]);

  // Load cart when user changes
  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // Add item to cart
  const addItem = async (productId, quantity = 1) => {
    const { data } = await apiAddToCart(productId, quantity);
    await loadCart(); // refresh cart state
    return data;
  };

  // Update item quantity
  const updateItem = async (productId, quantity) => {
    const { data } = await apiUpdateCartItem(productId, quantity);
    await loadCart();
    return data;
  };

  // Remove item from cart
  const removeItem = async (productId) => {
    const { data } = await apiRemoveCartItem(productId);
    await loadCart();
    return data;
  };

  // Clear entire cart
  const clearAllItems = async () => {
    const { data } = await apiClearCart();
    await loadCart();
    return data;
  };

  const value = {
    cartItems,
    totalItems,
    grandTotal,
    cartLoading,
    addItem,
    updateItem,
    removeItem,
    clearAllItems,
    loadCart,
    isCustomer,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContext;
