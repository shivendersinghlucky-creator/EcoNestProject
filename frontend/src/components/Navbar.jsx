// ──────────────────────────────────────────────
// Navbar – top navigation bar (responsive)
// ──────────────────────────────────────────────
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { FiMenu, FiX, FiLogOut, FiShoppingBag, FiShoppingCart, FiUser } from "react-icons/fi";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { totalItems, isCustomer } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-primary-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wide">
            <FiShoppingBag className="text-2xl" />
            EcoNest
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6">
            {user ? (
              <>
                <Link to="/" className="hover:text-primary-200 transition">
                  Home
                </Link>
                {user.role === "admin" && (
                  <Link to="/admin" className="hover:text-primary-200 transition">
                    Dashboard
                  </Link>
                )}
                {/* Cart icon – customers only */}
                {isCustomer && (
                  <Link to="/cart" className="relative hover:text-primary-200 transition">
                    <FiShoppingCart className="text-xl" />
                    {totalItems > 0 && (
                      <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {totalItems > 99 ? "99+" : totalItems}
                      </span>
                    )}
                  </Link>
                )}
                <span className="flex items-center gap-1 text-primary-200 text-sm">
                  <FiUser /> {user.name} ({user.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 bg-primary-800 hover:bg-primary-900 px-3 py-1.5 rounded-lg transition"
                >
                  <FiLogOut /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-primary-200 transition">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-white text-primary-700 px-4 py-1.5 rounded-lg font-medium hover:bg-primary-50 transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden text-2xl"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-primary-800 px-4 pb-4 space-y-3">
          {user ? (
            <>
              <Link to="/" className="block hover:text-primary-200" onClick={() => setMenuOpen(false)}>
                Home
              </Link>
              {user.role === "admin" && (
                <Link to="/admin" className="block hover:text-primary-200" onClick={() => setMenuOpen(false)}>
                  Dashboard
                </Link>
              )}
              {/* Cart link – mobile – customers only */}
              {isCustomer && (
                <Link to="/cart" className="flex items-center gap-2 hover:text-primary-200" onClick={() => setMenuOpen(false)}>
                  <FiShoppingCart />
                  Cart
                  {totalItems > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                      {totalItems}
                    </span>
                  )}
                </Link>
              )}
              <span className="block text-primary-300 text-sm">
                {user.name} ({user.role})
              </span>
              <button
                onClick={() => { setMenuOpen(false); handleLogout(); }}
                className="flex items-center gap-1 text-red-300 hover:text-red-100"
              >
                <FiLogOut /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="block hover:text-primary-200" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="block hover:text-primary-200" onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
