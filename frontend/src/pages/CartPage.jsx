// ──────────────────────────────────────────────
// Cart Page – full cart view with quantity controls
// and pincode serviceability check
// ──────────────────────────────────────────────
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { checkPincode } from "../services/api";
import {
  FiTrash2,
  FiPlus,
  FiMinus,
  FiShoppingCart,
  FiAlertTriangle,
  FiArrowLeft,
  FiMapPin,
  FiCheck,
  FiX,
} from "react-icons/fi";

const CartPage = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    totalItems,
    grandTotal,
    cartLoading,
    updateItem,
    removeItem,
    clearAllItems,
  } = useCart();

  const [actionLoading, setActionLoading] = useState(null); // productId being acted on
  const [clearLoading, setClearLoading] = useState(false);

  // Pincode serviceability check
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState(null);
  const [pincodeChecking, setPincodeChecking] = useState(false);

  const handleCheckPincode = async () => {
    if (!pincode || pincode.length !== 6) {
      toast.error("Enter a valid 6-digit pincode");
      return;
    }
    try {
      setPincodeChecking(true);
      setPincodeResult(null);
      const { data } = await checkPincode(pincode);
      setPincodeResult(data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to check pincode");
    } finally {
      setPincodeChecking(false);
    }
  };

  const handleQuantityChange = async (productId, newQty) => {
    if (newQty < 1) return;
    try {
      setActionLoading(productId);
      await updateItem(productId, newQty);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update quantity");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemove = async (productId, name) => {
    try {
      setActionLoading(productId);
      await removeItem(productId);
      toast.success(`${name} removed from cart`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove item");
    } finally {
      setActionLoading(null);
    }
  };

  const handleClear = async () => {
    try {
      setClearLoading(true);
      await clearAllItems();
      toast.success("Cart cleared");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to clear cart");
    } finally {
      setClearLoading(false);
    }
  };

  // Loading state
  if (cartLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Empty cart
  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <FiShoppingCart className="mx-auto text-6xl text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">
          Your cart is empty
        </h2>
        <p className="text-gray-500 mb-6">
          Looks like you haven't added anything to your cart yet.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-xl hover:bg-primary-700 transition"
        >
          <FiArrowLeft /> Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Shopping Cart{" "}
          <span className="text-lg font-normal text-gray-500">
            ({totalItems} {totalItems === 1 ? "item" : "items"})
          </span>
        </h1>
        <button
          onClick={handleClear}
          disabled={clearLoading}
          className="flex items-center gap-2 text-red-500 hover:text-red-700 text-sm font-medium transition disabled:opacity-50"
        >
          <FiTrash2 /> {clearLoading ? "Clearing…" : "Clear Cart"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.productId}
              className="bg-white rounded-2xl shadow-md p-4 flex gap-4 relative"
            >
              {/* Image */}
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://via.placeholder.com/200x200?text=No+Image";
                  }}
                />
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-800 truncate">
                  {item.name}
                </h3>

                <p className="text-xl font-bold text-primary-600 mt-1">
                  ${item.pricePerUnit.toFixed(2)}
                </p>

                {/* Price changed warning */}
                {item.priceChanged && (
                  <p className="text-xs text-amber-600 flex items-center gap-1 mt-1">
                    <FiAlertTriangle /> Price updated since you added this item
                  </p>
                )}

                {/* Stock warning */}
                {item.stockWarning && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                    <FiAlertTriangle /> {item.stockWarning}
                  </p>
                )}

                {/* Quantity controls */}
                <div className="flex items-center gap-3 mt-3">
                  <button
                    onClick={() =>
                      handleQuantityChange(item.productId, item.quantity - 1)
                    }
                    disabled={item.quantity <= 1 || actionLoading === item.productId}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-40 transition"
                  >
                    <FiMinus className="text-sm" />
                  </button>

                  <span className="w-10 text-center font-medium text-gray-800">
                    {actionLoading === item.productId ? (
                      <span className="inline-block w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      item.quantity
                    )}
                  </span>

                  <button
                    onClick={() =>
                      handleQuantityChange(item.productId, item.quantity + 1)
                    }
                    disabled={
                      item.quantity >= item.unitsAvailable ||
                      actionLoading === item.productId
                    }
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-40 transition"
                  >
                    <FiPlus className="text-sm" />
                  </button>

                  <span className="text-xs text-gray-400 ml-1">
                    / {item.unitsAvailable} available
                  </span>
                </div>
              </div>

              {/* Subtotal & Remove */}
              <div className="flex flex-col items-end justify-between">
                <button
                  onClick={() => handleRemove(item.productId, item.name)}
                  disabled={actionLoading === item.productId}
                  className="text-gray-400 hover:text-red-500 transition p-1"
                  title="Remove"
                >
                  <FiTrash2 />
                </button>

                <p className="text-lg font-bold text-gray-800">
                  ${item.subtotal.toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-md p-6 sticky top-24">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Order Summary
            </h2>

            <div className="space-y-3 mb-6">
              {cartItems.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between text-sm text-gray-600"
                >
                  <span className="truncate mr-2">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="flex-shrink-0 font-medium">
                    ${item.subtotal.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <hr className="mb-4" />

            <div className="flex justify-between text-lg font-bold text-gray-800 mb-6">
              <span>Grand Total</span>
              <span className="text-primary-600">
                ${grandTotal.toFixed(2)}
              </span>
            </div>

            {/* Pincode Serviceability Check */}
            <div className="mb-5">
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <FiMapPin className="text-primary-500" /> Check Delivery Availability
              </label>
              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => {
                    setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setPincodeResult(null);
                  }}
                  placeholder="Enter 6-digit pincode"
                  maxLength={6}
                  className="flex-1 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
                <button
                  onClick={handleCheckPincode}
                  disabled={pincodeChecking || pincode.length !== 6}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 transition"
                >
                  {pincodeChecking ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    "Check"
                  )}
                </button>
              </div>

              {/* Result */}
              {pincodeResult && (
                <div
                  className={`mt-3 p-3 rounded-lg text-sm ${
                    pincodeResult.serviceable
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-red-50 text-red-600 border border-red-200"
                  }`}
                >
                  <div className="flex items-center gap-2 font-medium">
                    {pincodeResult.serviceable ? (
                      <FiCheck className="text-green-500" />
                    ) : (
                      <FiX className="text-red-500" />
                    )}
                    {pincodeResult.message}
                  </div>
                  {pincodeResult.serviceable && (
                    <div className="mt-1 text-xs text-gray-600 space-y-0.5">
                      {pincodeResult.city && (
                        <p>Location: {pincodeResult.city}{pincodeResult.state ? `, ${pincodeResult.state}` : ""}</p>
                      )}
                      <p>Estimated delivery: {pincodeResult.deliveryDays} day(s)</p>
                      {pincodeResult.codAvailable !== undefined && (
                        <p>COD: {pincodeResult.codAvailable ? "Available" : "Not available"}</p>
                      )}
                      {pincodeResult.distance && (
                        <p>Distance: {pincodeResult.distance} km from warehouse</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() =>
                navigate("/checkout/address", {
                  state: { pincodeResult },
                })
              }
              disabled={!pincodeResult?.serviceable}
              className="w-full bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Proceed to Checkout
            </button>
            {!pincodeResult?.serviceable && (
              <p className="text-xs text-gray-400 text-center mt-2">
                Please check delivery pincode before checkout
              </p>
            )}

            <Link
              to="/"
              className="block text-center text-primary-600 hover:text-primary-700 text-sm mt-4 transition"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
