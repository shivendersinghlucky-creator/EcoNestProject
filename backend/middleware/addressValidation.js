// ──────────────────────────────────────────────
// Address Validation Middleware
// Server-side validation for address fields
// ──────────────────────────────────────────────

/**
 * validateAddress – validates & sanitises address body fields.
 * Attaches cleaned values to req.cleanAddress for the controller.
 */
const validateAddress = (req, res, next) => {
  const {
    fullName,
    mobile,
    addressLine1,
    addressLine2,
    landmark,
    city,
    state,
    pincode,
    addressType,
    isDefault,
  } = req.body;

  const errors = [];

  // ── Required fields ──
  if (!fullName || !fullName.trim()) errors.push("Full name is required");
  if (!mobile || !mobile.trim()) errors.push("Mobile number is required");
  else if (!/^\d{10}$/.test(mobile.trim()))
    errors.push("Mobile number must be exactly 10 digits");

  if (!addressLine1 || !addressLine1.trim())
    errors.push("House / Flat / Building is required");
  if (!city || !city.trim()) errors.push("City is required");
  if (!state || !state.trim()) errors.push("State is required");

  if (!pincode || !pincode.trim()) errors.push("Pincode is required");
  else if (!/^\d{6}$/.test(pincode.trim()))
    errors.push("Pincode must be a 6-digit number");

  if (errors.length > 0) {
    return res.status(400).json({ message: errors.join("; ") });
  }

  // Sanitised / trimmed values
  req.cleanAddress = {
    fullName: fullName.trim(),
    mobile: mobile.trim(),
    addressLine1: addressLine1.trim(),
    addressLine2: (addressLine2 || "").trim(),
    landmark: (landmark || "").trim(),
    city: city.trim(),
    state: state.trim(),
    pincode: pincode.trim(),
    addressType: ["Home", "Work", "Other"].includes(addressType)
      ? addressType
      : "Home",
    isDefault: !!isDefault,
  };

  next();
};

module.exports = { validateAddress };
