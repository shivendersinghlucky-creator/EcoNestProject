// ──────────────────────────────────────────────
// Address Controller
// CRUD + default-address management
// ──────────────────────────────────────────────
const Address = require("../models/Address");

// ─── helpers ────────────────────────────────
/** Ensure only ONE address is the default per user */
const _clearDefaults = (userId) =>
  Address.updateMany({ userId, isDefault: true }, { isDefault: false });

// ─── 1. Add a new address ───────────────────
const addAddress = async (req, res) => {
  try {
    const userId = req.user._id;
    const data = req.cleanAddress; // set by validateAddress middleware

    // If this is the user's first address, make it default automatically
    const count = await Address.countDocuments({ userId });
    if (count === 0) data.isDefault = true;
    else if (data.isDefault) await _clearDefaults(userId);

    const address = await Address.create({ ...data, userId });
    res.status(201).json(address);
  } catch (err) {
    console.error("addAddress error:", err.message);
    res.status(500).json({ message: "Failed to add address" });
  }
};

// ─── 2. Get all addresses for the user ──────
const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ userId: req.user._id }).sort({
      isDefault: -1,
      updatedAt: -1,
    });
    res.json(addresses);
  } catch (err) {
    console.error("getAddresses error:", err.message);
    res.status(500).json({ message: "Failed to fetch addresses" });
  }
};

// ─── 3. Get single address ──────────────────
const getAddressById = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!address)
      return res.status(404).json({ message: "Address not found" });
    res.json(address);
  } catch (err) {
    console.error("getAddressById error:", err.message);
    res.status(500).json({ message: "Failed to fetch address" });
  }
};

// ─── 4. Update an address ───────────────────
const updateAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!address)
      return res.status(404).json({ message: "Address not found" });

    const data = req.cleanAddress;

    // If making this the new default, unmark the previous one
    if (data.isDefault && !address.isDefault) {
      await _clearDefaults(req.user._id);
    }

    Object.assign(address, data);
    await address.save();
    res.json(address);
  } catch (err) {
    console.error("updateAddress error:", err.message);
    res.status(500).json({ message: "Failed to update address" });
  }
};

// ─── 5. Delete an address ───────────────────
const deleteAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!address)
      return res.status(404).json({ message: "Address not found" });

    // If the deleted address was default, promote the latest remaining
    if (address.isDefault) {
      const latest = await Address.findOne({ userId: req.user._id }).sort({
        updatedAt: -1,
      });
      if (latest) {
        latest.isDefault = true;
        await latest.save();
      }
    }

    res.json({ message: "Address deleted" });
  } catch (err) {
    console.error("deleteAddress error:", err.message);
    res.status(500).json({ message: "Failed to delete address" });
  }
};

// ─── 6. Set an address as default ───────────
const setDefault = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!address)
      return res.status(404).json({ message: "Address not found" });

    await _clearDefaults(req.user._id);
    address.isDefault = true;
    await address.save();
    res.json(address);
  } catch (err) {
    console.error("setDefault error:", err.message);
    res.status(500).json({ message: "Failed to set default address" });
  }
};

module.exports = {
  addAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefault,
};
