// ──────────────────────────────────────────────
// App – root component with routing
// ──────────────────────────────────────────────
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";
import AdminRoute from "./components/AdminRoute";
import CustomerRoute from "./components/CustomerRoute";

// Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import HomePage from "./pages/HomePage";
import AdminDashboard from "./pages/AdminDashboard";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import CartPage from "./pages/CartPage";
import ManagePincodes from "./pages/ManagePincodes";
import CheckoutAddress from "./pages/CheckoutAddress";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          {/* Toast notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { borderRadius: "12px", padding: "12px 16px" },
            }}
          />

          {/* Navigation bar */}
          <Navbar />

          {/* Route definitions */}
          <main className="min-h-[calc(100vh-4rem)]">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected – any authenticated user */}
              <Route
                path="/"
                element={
                  <PrivateRoute>
                    <HomePage />
                  </PrivateRoute>
                }
              />

              {/* Protected – customer only – cart */}
              <Route
                path="/cart"
                element={
                  <CustomerRoute>
                    <CartPage />
                  </CustomerRoute>
                }
              />

              {/* Protected – customer only – checkout address selection */}
              <Route
                path="/checkout/address"
                element={
                  <CustomerRoute>
                    <CheckoutAddress />
                  </CustomerRoute>
                }
              />

              {/* Protected – admin only */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/add-product"
                element={
                  <AdminRoute>
                    <AddProduct />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/edit-product/:id"
                element={
                  <AdminRoute>
                    <EditProduct />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/pincodes"
                element={
                  <AdminRoute>
                    <ManagePincodes />
                  </AdminRoute>
                }
              />

              {/* Fallback – redirect unknown routes to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Footer */}
          <footer className="bg-gray-100 text-center text-gray-500 text-sm py-6 mt-12">
            &copy; {new Date().getFullYear()} EcoNest — Eco-Friendly eCommerce. All rights reserved.
          </footer>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
