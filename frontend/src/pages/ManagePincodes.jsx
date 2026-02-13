// ──────────────────────────────────────────────
// ManagePincodes – Admin page for CRUD on
// serviceable pincodes and warehouses
// ──────────────────────────────────────────────
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  listServiceablePincodes,
  addServiceablePincode,
  updateServiceablePincode,
  deleteServiceablePincode,
  listWarehouses,
  addWarehouse,
  updateWarehouse,
  deleteWarehouse,
} from "../services/api";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiMapPin,
  FiPackage,
  FiCheck,
  FiX,
} from "react-icons/fi";

// ── Reusable empty-form objects ──
const emptyPincode = {
  pincode: "",
  city: "",
  state: "",
  deliveryDays: "",
  codAvailable: true,
  isActive: true,
};
const emptyWarehouse = {
  name: "",
  pincode: "",
  city: "",
  state: "",
  latitude: "",
  longitude: "",
  maxServiceRadius: 80,
  isActive: true,
};

const ManagePincodes = () => {
  // ── State ──
  const [tab, setTab] = useState("pincodes"); // pincodes | warehouses
  const [pincodes, setPincodes] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pincode form
  const [pinForm, setPinForm] = useState(emptyPincode);
  const [editingPinId, setEditingPinId] = useState(null);
  const [pinSubmitting, setPinSubmitting] = useState(false);

  // Warehouse form
  const [whForm, setWhForm] = useState(emptyWarehouse);
  const [editingWhId, setEditingWhId] = useState(null);
  const [whSubmitting, setWhSubmitting] = useState(false);

  // ── Load data ──
  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [pinRes, whRes] = await Promise.all([
        listServiceablePincodes(),
        listWarehouses(),
      ]);
      setPincodes(pinRes.data);
      setWarehouses(whRes.data);
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // ══════════════════════════════════════
  //  Pincode handlers
  // ══════════════════════════════════════
  const handlePinSubmit = async (e) => {
    e.preventDefault();
    try {
      setPinSubmitting(true);
      const payload = {
        ...pinForm,
        deliveryDays: Number(pinForm.deliveryDays),
      };

      if (editingPinId) {
        await updateServiceablePincode(editingPinId, payload);
        toast.success("Pincode updated");
      } else {
        await addServiceablePincode(payload);
        toast.success("Pincode added");
      }
      setPinForm(emptyPincode);
      setEditingPinId(null);
      const { data } = await listServiceablePincodes();
      setPincodes(data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save pincode");
    } finally {
      setPinSubmitting(false);
    }
  };

  const handleEditPin = (pin) => {
    setPinForm({
      pincode: pin.pincode,
      city: pin.city,
      state: pin.state,
      deliveryDays: pin.deliveryDays,
      codAvailable: pin.codAvailable,
      isActive: pin.isActive,
    });
    setEditingPinId(pin._id);
  };

  const handleDeletePin = async (id) => {
    if (!window.confirm("Delete this pincode entry?")) return;
    try {
      await deleteServiceablePincode(id);
      toast.success("Pincode deleted");
      setPincodes((prev) => prev.filter((p) => p._id !== id));
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleToggleActive = async (pin) => {
    try {
      await updateServiceablePincode(pin._id, { isActive: !pin.isActive });
      setPincodes((prev) =>
        prev.map((p) =>
          p._id === pin._id ? { ...p, isActive: !p.isActive } : p
        )
      );
      toast.success(pin.isActive ? "Pincode deactivated" : "Pincode activated");
    } catch {
      toast.error("Failed to update");
    }
  };

  // ══════════════════════════════════════
  //  Warehouse handlers
  // ══════════════════════════════════════
  const handleWhSubmit = async (e) => {
    e.preventDefault();
    try {
      setWhSubmitting(true);
      const payload = {
        ...whForm,
        latitude: Number(whForm.latitude),
        longitude: Number(whForm.longitude),
        maxServiceRadius: Number(whForm.maxServiceRadius),
      };

      if (editingWhId) {
        await updateWarehouse(editingWhId, payload);
        toast.success("Warehouse updated");
      } else {
        await addWarehouse(payload);
        toast.success("Warehouse added");
      }
      setWhForm(emptyWarehouse);
      setEditingWhId(null);
      const { data } = await listWarehouses();
      setWarehouses(data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save warehouse");
    } finally {
      setWhSubmitting(false);
    }
  };

  const handleEditWh = (wh) => {
    setWhForm({
      name: wh.name,
      pincode: wh.pincode,
      city: wh.city || "",
      state: wh.state || "",
      latitude: wh.latitude,
      longitude: wh.longitude,
      maxServiceRadius: wh.maxServiceRadius,
      isActive: wh.isActive,
    });
    setEditingWhId(wh._id);
  };

  const handleDeleteWh = async (id) => {
    if (!window.confirm("Delete this warehouse?")) return;
    try {
      await deleteWarehouse(id);
      toast.success("Warehouse deleted");
      setWarehouses((prev) => prev.filter((w) => w._id !== id));
    } catch {
      toast.error("Failed to delete");
    }
  };

  // ── Loading ──
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2 mb-2">
        <FiMapPin /> Pincode Serviceability
      </h1>
      <p className="text-gray-500 mb-6">
        Manage delivery pincodes and warehouse locations
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("pincodes")}
          className={`px-5 py-2 rounded-lg font-medium transition ${
            tab === "pincodes"
              ? "bg-primary-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <FiMapPin className="inline mr-1" /> Pincodes ({pincodes.length})
        </button>
        <button
          onClick={() => setTab("warehouses")}
          className={`px-5 py-2 rounded-lg font-medium transition ${
            tab === "warehouses"
              ? "bg-primary-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <FiPackage className="inline mr-1" /> Warehouses ({warehouses.length})
        </button>
      </div>

      {/* ════════════════ PINCODES TAB ════════════════ */}
      {tab === "pincodes" && (
        <div className="space-y-6">
          {/* Add / Edit form */}
          <form
            onSubmit={handlePinSubmit}
            className="bg-white rounded-2xl shadow-md p-6"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {editingPinId ? "Edit Pincode" : "Add New Pincode"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Pincode (6 digits)"
                value={pinForm.pincode}
                onChange={(e) =>
                  setPinForm({ ...pinForm, pincode: e.target.value })
                }
                maxLength={6}
                required
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="text"
                placeholder="City"
                value={pinForm.city}
                onChange={(e) =>
                  setPinForm({ ...pinForm, city: e.target.value })
                }
                required
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="text"
                placeholder="State"
                value={pinForm.state}
                onChange={(e) =>
                  setPinForm({ ...pinForm, state: e.target.value })
                }
                required
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="number"
                placeholder="Delivery Days"
                value={pinForm.deliveryDays}
                onChange={(e) =>
                  setPinForm({ ...pinForm, deliveryDays: e.target.value })
                }
                min={1}
                required
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={pinForm.codAvailable}
                  onChange={(e) =>
                    setPinForm({ ...pinForm, codAvailable: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                COD Available
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={pinForm.isActive}
                  onChange={(e) =>
                    setPinForm({ ...pinForm, isActive: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                Active
              </label>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                type="submit"
                disabled={pinSubmitting}
                className="inline-flex items-center gap-2 bg-primary-600 text-white px-5 py-2 rounded-lg hover:bg-primary-700 transition disabled:opacity-50"
              >
                {pinSubmitting ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <FiPlus />
                )}
                {editingPinId ? "Update" : "Add"}
              </button>
              {editingPinId && (
                <button
                  type="button"
                  onClick={() => {
                    setPinForm(emptyPincode);
                    setEditingPinId(null);
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Pincode Table */}
          <div className="bg-white rounded-2xl shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Pincode
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      City
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      State
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Days
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      COD
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pincodes.map((pin) => (
                    <tr key={pin._id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-mono font-medium text-gray-800">
                        {pin.pincode}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{pin.city}</td>
                      <td className="px-4 py-3 text-gray-700">{pin.state}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {pin.deliveryDays}
                      </td>
                      <td className="px-4 py-3">
                        {pin.codAvailable ? (
                          <FiCheck className="text-green-500" />
                        ) : (
                          <FiX className="text-red-400" />
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleActive(pin)}
                          className={`text-xs font-medium px-3 py-1 rounded-full ${
                            pin.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {pin.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleEditPin(pin)}
                          className="inline-flex items-center gap-1 text-sm bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1 rounded-lg transition"
                        >
                          <FiEdit2 /> Edit
                        </button>
                        <button
                          onClick={() => handleDeletePin(pin._id)}
                          className="inline-flex items-center gap-1 text-sm bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1 rounded-lg transition"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {pincodes.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="text-center py-8 text-gray-400"
                      >
                        No pincodes added yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ WAREHOUSES TAB ════════════════ */}
      {tab === "warehouses" && (
        <div className="space-y-6">
          {/* Add / Edit form */}
          <form
            onSubmit={handleWhSubmit}
            className="bg-white rounded-2xl shadow-md p-6"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {editingWhId ? "Edit Warehouse" : "Add New Warehouse"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Warehouse Name"
                value={whForm.name}
                onChange={(e) =>
                  setWhForm({ ...whForm, name: e.target.value })
                }
                required
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="text"
                placeholder="Pincode"
                value={whForm.pincode}
                onChange={(e) =>
                  setWhForm({ ...whForm, pincode: e.target.value })
                }
                maxLength={6}
                required
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="text"
                placeholder="City"
                value={whForm.city}
                onChange={(e) =>
                  setWhForm({ ...whForm, city: e.target.value })
                }
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="text"
                placeholder="State"
                value={whForm.state}
                onChange={(e) =>
                  setWhForm({ ...whForm, state: e.target.value })
                }
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="number"
                step="any"
                placeholder="Latitude"
                value={whForm.latitude}
                onChange={(e) =>
                  setWhForm({ ...whForm, latitude: e.target.value })
                }
                required
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="number"
                step="any"
                placeholder="Longitude"
                value={whForm.longitude}
                onChange={(e) =>
                  setWhForm({ ...whForm, longitude: e.target.value })
                }
                required
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="number"
                placeholder="Max Radius (km)"
                value={whForm.maxServiceRadius}
                onChange={(e) =>
                  setWhForm({ ...whForm, maxServiceRadius: e.target.value })
                }
                min={1}
                required
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={whForm.isActive}
                  onChange={(e) =>
                    setWhForm({ ...whForm, isActive: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                Active
              </label>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                type="submit"
                disabled={whSubmitting}
                className="inline-flex items-center gap-2 bg-primary-600 text-white px-5 py-2 rounded-lg hover:bg-primary-700 transition disabled:opacity-50"
              >
                {whSubmitting ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <FiPlus />
                )}
                {editingWhId ? "Update" : "Add"}
              </button>
              {editingWhId && (
                <button
                  type="button"
                  onClick={() => {
                    setWhForm(emptyWarehouse);
                    setEditingWhId(null);
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Warehouse Table */}
          <div className="bg-white rounded-2xl shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Pincode
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      City
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Lat / Lon
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Radius
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {warehouses.map((wh) => (
                    <tr key={wh._id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {wh.name}
                      </td>
                      <td className="px-4 py-3 font-mono">{wh.pincode}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {wh.city || "—"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {wh.latitude}, {wh.longitude}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {wh.maxServiceRadius} km
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-medium px-3 py-1 rounded-full ${
                            wh.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {wh.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleEditWh(wh)}
                          className="inline-flex items-center gap-1 text-sm bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1 rounded-lg transition"
                        >
                          <FiEdit2 /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteWh(wh._id)}
                          className="inline-flex items-center gap-1 text-sm bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1 rounded-lg transition"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {warehouses.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="text-center py-8 text-gray-400"
                      >
                        No warehouses added yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePincodes;
