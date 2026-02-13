// ──────────────────────────────────────────────
// Auth Context – global authentication state
// Provides user info, login, register, logout
// ──────────────────────────────────────────────
import { createContext, useContext, useState, useEffect } from "react";
import { loginUser, registerUser, getMe } from "../services/api";

const AuthContext = createContext(null);

// Custom hook for consuming auth context
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);   // { _id, name, email, role, token }
  const [loading, setLoading] = useState(true);

  // On mount, restore user from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("econest_user") || "null");
    if (stored?.token) {
      setUser(stored);
    }
    setLoading(false);
  }, []);

  // ── Login ─────────────────────────────────────
  const login = async (email, password) => {
    const { data } = await loginUser({ email, password });
    localStorage.setItem("econest_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  // ── Register ──────────────────────────────────
  const register = async (name, email, password) => {
    const { data } = await registerUser({ name, email, password });
    localStorage.setItem("econest_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  // ── Logout ────────────────────────────────────
  const logout = () => {
    localStorage.removeItem("econest_user");
    setUser(null);
  };

  const value = { user, loading, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
