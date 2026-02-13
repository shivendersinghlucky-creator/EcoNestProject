// ──────────────────────────────────────────────
// ProductCard – displays a single product tile
// with Add to Cart for customer users
// ──────────────────────────────────────────────
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { FiShoppingCart, FiPlus, FiMinus } from "react-icons/fi";

const ProductCard = ({ product }) => {
  const { user } = useAuth();
  const { addItem, isCustomer } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const inStock = product.unitsAvailable > 0;

  const handleAddToCart = async () => {
    if (!user) {
      toast.error("Please log in to add items to cart");
      return;
    }
    if (user.role !== "customer") {
      toast.error("Cart is only available for customers");
      return;
    }
    if (!inStock) {
      toast.error("Product is out of stock");
      return;
    }
    if (quantity > product.unitsAvailable) {
      toast.error(`Only ${product.unitsAvailable} units available`);
      return;
    }

    try {
      setAdding(true);
      await addItem(product._id, quantity);
      toast.success("Product added to cart");
      setQuantity(1); // reset selector
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col">
      {/* Product Image */}
      <div className="h-56 bg-gray-100 flex items-center justify-center overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://via.placeholder.com/400x400?text=No+Image";
          }}
        />
      </div>

      {/* Product Info */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
          {product.name}
        </h3>

        <div className="mt-auto space-y-3">
          <p className="text-2xl font-bold text-primary-600">
            ${product.pricePerUnit.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500">
            {inStock ? (
              <span className="text-green-600 font-medium">
                {product.unitsAvailable} units available
              </span>
            ) : (
              <span className="text-red-500 font-medium">Out of stock</span>
            )}
          </p>

          {/* Add to Cart – only for logged-in customers */}
          {isCustomer && (
            <div className="flex items-center gap-2 pt-1">
              {/* Quantity selector */}
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition"
                  disabled={!inStock}
                >
                  <FiMinus className="text-xs" />
                </button>
                <span className="w-8 text-center text-sm font-medium">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(product.unitsAvailable, q + 1)
                    )
                  }
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition"
                  disabled={!inStock}
                >
                  <FiPlus className="text-xs" />
                </button>
              </div>

              {/* Add button */}
              <button
                onClick={handleAddToCart}
                disabled={!inStock || adding}
                className="flex-1 flex items-center justify-center gap-2 bg-primary-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {adding ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <FiShoppingCart /> Add to Cart
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
