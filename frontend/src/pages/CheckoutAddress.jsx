// ──────────────────────────────────────────────
// CheckoutAddress Page – select / add / edit / delete
// shipping addresses before placing an order
// ──────────────────────────────────────────────
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiMapPin,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCheck,
  FiArrowLeft,
  FiHome,
  FiBriefcase,
  FiStar,
} from "react-icons/fi";
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../services/api";

// ── Indian states for dropdown ──────────────
const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim",
  "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal", "Delhi", "Chandigarh", "Puducherry",
];

const EMPTY_FORM = {
  fullName: "",
  mobile: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  addressType: "Home",
  isDefault: false,
};

const ADDRESS_TYPE_ICONS = {
  Home: FiHome,
  Work: FiBriefcase,
  Other: FiMapPin,
};

export default function CheckoutAddress() {
  const navigate = useNavigate();
  const location = useLocation();

  // Pincode result passed from CartPage
  const pincodeResult = location.state?.pincodeResult || null;

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // ── Fetch addresses on mount ────────────────
  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      const { data } = await getAddresses();
      setAddresses(data);
      // Auto-select the default address
      const def = data.find((a) => a.isDefault);
      if (def) setSelectedId(def._id);
      else if (data.length) setSelectedId(data[0]._id);
    } catch {
      toast.error("Failed to load addresses");
    } finally {
      setLoading(false);
    }
  };

  // ── Form helpers ─────────────────────────────
  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEditForm = (addr) => {
    setEditingId(addr._id);
    setForm({
      fullName: addr.fullName,
      mobile: addr.mobile,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || "",
      landmark: addr.landmark || "",
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      addressType: addr.addressType,
      isDefault: addr.isDefault,
    });
    setShowForm(true);
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  // ── Save (add / update) ─────────────────────
  const handleSave = async (e) => {
    e.preventDefault();

    // Basic client-side validation
    if (!/^\d{10}$/.test(form.mobile))
      return toast.error("Mobile must be 10 digits");
    if (!/^\d{6}$/.test(form.pincode))
      return toast.error("Pincode must be 6 digits");

    try {
      setSaving(true);
      if (editingId) {
        await updateAddress(editingId, form);
        toast.success("Address updated");
      } else {
        await addAddress(form);
        toast.success("Address added");
      }
      cancelForm();
      await loadAddresses();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save address");
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ──────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      await deleteAddress(id);
      toast.success("Address deleted");
      if (selectedId === id) setSelectedId(null);
      await loadAddresses();
    } catch {
      toast.error("Failed to delete address");
    }
  };

  // ── Set Default ─────────────────────────────
  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddress(id);
      toast.success("Default address updated");
      await loadAddresses();
    } catch {
      toast.error("Failed to set default");
    }
  };

  // ── Continue to checkout summary ────────────
  const handleContinue = () => {
    if (!selectedId) return toast.error("Please select a delivery address");
    const selected = addresses.find((a) => a._id === selectedId);
    // Navigate forward (placeholder – replace with actual order summary / payment page later)
    toast.success(`Delivering to ${selected.fullName}, ${selected.city}`);
    navigate("/checkout/summary", {
      state: { address: selected, pincodeResult },
    });
  };

  // ──────────────────────────────────────────────────────
  // RENDER
  // ──────────────────────────────────────────────────────
  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600" />
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* ── Header ───────────────────────────── */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate("/cart")}
          className="p-2 rounded-lg hover:bg-gray-100 transition"
          title="Back to cart"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">
          Select a delivery address
        </h1>
      </div>

      {/* ── Delivery info from pincode ────────── */}
      {pincodeResult && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
          <strong>Delivering to pincode {pincodeResult.pincode}</strong>
          {pincodeResult.estimatedDays && (
            <span className="ml-2">
              — Estimated delivery in{" "}
              <strong>{pincodeResult.estimatedDays} day(s)</strong>
            </span>
          )}
        </div>
      )}

      {/* ── Add new address button ──────────── */}
      {!showForm && (
        <button
          onClick={openAddForm}
          className="w-full mb-6 flex items-center justify-center gap-2 border-2 border-dashed border-primary-400 text-primary-600 py-3 rounded-lg hover:bg-primary-50 transition font-medium"
        >
          <FiPlus className="w-5 h-5" />
          Add a new address
        </button>
      )}

      {/* ── Address form (add / edit) ──────── */}
      {showForm && (
        <div className="mb-6 bg-white border rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">
            {editingId ? "Edit address" : "Add a new address"}
          </h2>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-400 focus:outline-none"
                placeholder="John Doe"
              />
            </div>

            {/* Mobile */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mobile Number *
              </label>
              <input
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                required
                maxLength={10}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-400 focus:outline-none"
                placeholder="9876543210"
              />
            </div>

            {/* Address Line 1 */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                House / Flat / Building *
              </label>
              <input
                name="addressLine1"
                value={form.addressLine1}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-400 focus:outline-none"
                placeholder="Flat 101, Green Valley Apartments"
              />
            </div>

            {/* Address Line 2 */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Area / Street
              </label>
              <input
                name="addressLine2"
                value={form.addressLine2}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-400 focus:outline-none"
                placeholder="MG Road, Near City Mall"
              />
            </div>

            {/* Landmark */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Landmark
              </label>
              <input
                name="landmark"
                value={form.landmark}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-400 focus:outline-none"
                placeholder="Near central park"
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City *
              </label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-400 focus:outline-none"
                placeholder="Pune"
              />
            </div>

            {/* State */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                State *
              </label>
              <select
                name="state"
                value={form.state}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-400 focus:outline-none"
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Pincode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pincode *
              </label>
              <input
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                required
                maxLength={6}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-400 focus:outline-none"
                placeholder="412201"
              />
            </div>

            {/* Address Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address Type
              </label>
              <div className="flex gap-3 mt-1">
                {["Home", "Work", "Other"].map((t) => (
                  <label
                    key={t}
                    className={`flex items-center gap-1 px-3 py-1.5 border rounded-full cursor-pointer text-sm transition ${
                      form.addressType === t
                        ? "border-primary-500 bg-primary-50 text-primary-700"
                        : "border-gray-300 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="addressType"
                      value={t}
                      checked={form.addressType === t}
                      onChange={handleChange}
                      className="hidden"
                    />
                    {t}
                  </label>
                ))}
              </div>
            </div>

            {/* isDefault */}
            <div className="flex items-center gap-2 md:col-span-2">
              <input
                type="checkbox"
                id="isDefault"
                name="isDefault"
                checked={form.isDefault}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-400"
              />
              <label htmlFor="isDefault" className="text-sm text-gray-700">
                Make this my default address
              </label>
            </div>

            {/* Actions */}
            <div className="md:col-span-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={cancelForm}
                className="px-5 py-2 rounded-lg border text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition disabled:opacity-50"
              >
                {saving ? "Saving…" : editingId ? "Update Address" : "Save Address"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Address list ───────────────────── */}
      {addresses.length === 0 && !showForm ? (
        <div className="text-center py-16 text-gray-500">
          <FiMapPin className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-lg font-medium">No saved addresses</p>
          <p className="text-sm">Add an address to continue checkout</p>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((addr) => {
            const TypeIcon = ADDRESS_TYPE_ICONS[addr.addressType] || FiMapPin;
            const isSelected = selectedId === addr._id;
            return (
              <div
                key={addr._id}
                onClick={() => setSelectedId(addr._id)}
                className={`relative border rounded-lg p-5 cursor-pointer transition ${
                  isSelected
                    ? "border-primary-500 bg-primary-50 shadow"
                    : "border-gray-200 hover:border-gray-400"
                }`}
              >
                {/* Radio + Name row */}
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      isSelected ? "border-primary-600" : "border-gray-300"
                    }`}
                  >
                    {isSelected && (
                      <div className="w-3 h-3 rounded-full bg-primary-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-800">
                        {addr.fullName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        <TypeIcon className="w-3 h-3" />
                        {addr.addressType}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                          <FiStar className="w-3 h-3" />
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {addr.addressLine1}
                      {addr.addressLine2 && `, ${addr.addressLine2}`}
                    </p>
                    {addr.landmark && (
                      <p className="text-sm text-gray-500">
                        Landmark: {addr.landmark}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">
                      {addr.city}, {addr.state} – {addr.pincode}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Mobile: <span className="font-medium">{addr.mobile}</span>
                    </p>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2 mt-3 ml-8">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditForm(addr);
                    }}
                    className="text-xs flex items-center gap-1 text-blue-600 hover:underline"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(addr._id);
                    }}
                    className="text-xs flex items-center gap-1 text-red-600 hover:underline"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                  {!addr.isDefault && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSetDefault(addr._id);
                      }}
                      className="text-xs flex items-center gap-1 text-yellow-600 hover:underline"
                    >
                      <FiStar className="w-3.5 h-3.5" /> Set as default
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Continue button ────────────────── */}
      {addresses.length > 0 && !showForm && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleContinue}
            disabled={!selectedId}
            className="flex items-center gap-2 px-8 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiCheck className="w-5 h-5" />
            Deliver to this address
          </button>
        </div>
      )}
    </div>
  );
}
