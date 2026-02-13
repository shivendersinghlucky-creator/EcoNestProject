// ──────────────────────────────────────────────
// Auth Middleware – verifies JWT & role access
// ──────────────────────────────────────────────
const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * protect – Ensures the request has a valid JWT.
 * Attaches the authenticated user object to req.user.
 */
const protect = async (req, res, next) => {
  let token;

  // Read token from Authorization header (Bearer <token>)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized – no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach user (without password) for downstream handlers
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      return res.status(401).json({ message: "User no longer exists" });
    }
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized – token invalid" });
  }
};

/**
 * adminOnly – Gate that only allows users with role "admin".
 * Must be used AFTER the protect middleware.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res
    .status(403)
    .json({ message: "Access denied – admin privileges required" });
};

module.exports = { protect, adminOnly };
