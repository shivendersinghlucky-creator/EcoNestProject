// ──────────────────────────────────────────────
// Axios API service – centralised HTTP client
// ──────────────────────────────────────────────
import axios from "axios";

// In dev the Vite proxy forwards /api → localhost:5000
// In production, set VITE_API_URL to the backend origin.
const API = axios.create({
  baseURL: "/api",
});

// Attach JWT token to every outgoing request if available
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem("econest_user") || "null");
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// ── Auth endpoints ──────────────────────────────────────
export const loginUser = (data) => API.post("/auth/login", data);
export const registerUser = (data) => API.post("/auth/register", data);
export const getMe = () => API.get("/auth/me");

// ── Product endpoints ───────────────────────────────────
export const fetchProducts = (search = "") =>
  API.get(`/products${search ? `?search=${encodeURIComponent(search)}` : ""}`);

export const fetchProductById = (id) => API.get(`/products/${id}`);

export const createProduct = (formData) =>
  API.post("/products", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateProduct = (id, formData) =>
  API.put(`/products/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteProduct = (id) => API.delete(`/products/${id}`);

// ── Cart endpoints ──────────────────────────────────────
export const addToCart = (productId, quantity = 1) =>
  API.post("/cart/add", { productId, quantity });

export const getCart = () => API.get("/cart");

export const updateCartItem = (productId, quantity) =>
  API.put(`/cart/update/${productId}`, { quantity });

export const removeCartItem = (productId) =>
  API.delete(`/cart/remove/${productId}`);

export const clearCart = () => API.delete("/cart/clear");

// ── Serviceability endpoints ────────────────────────────
// Customer
export const checkPincode = (pincode) =>
  API.post("/serviceability/check", { pincode });

// Admin – pincode management
export const listServiceablePincodes = () =>
  API.get("/serviceability/list");

export const addServiceablePincode = (data) =>
  API.post("/serviceability/add", data);

export const updateServiceablePincode = (id, data) =>
  API.put(`/serviceability/update/${id}`, data);

export const deleteServiceablePincode = (id) =>
  API.delete(`/serviceability/delete/${id}`);

// Admin – warehouse management
export const listWarehouses = () =>
  API.get("/serviceability/warehouses");

export const addWarehouse = (data) =>
  API.post("/serviceability/warehouses", data);

export const updateWarehouse = (id, data) =>
  API.put(`/serviceability/warehouses/${id}`, data);

export const deleteWarehouse = (id) =>
  API.delete(`/serviceability/warehouses/${id}`);

// ── Address endpoints ───────────────────────────────────
export const addAddress = (data) => API.post("/address/add", data);

export const getAddresses = () => API.get("/address");

export const getAddressById = (id) => API.get(`/address/${id}`);

export const updateAddress = (id, data) =>
  API.put(`/address/update/${id}`, data);

export const deleteAddress = (id) => API.delete(`/address/delete/${id}`);

export const setDefaultAddress = (id) =>
  API.put(`/address/set-default/${id}`);

export default API;
