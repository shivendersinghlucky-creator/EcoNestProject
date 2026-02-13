// ──────────────────────────────────────────────
// Home Page – product grid with real-time search
// ──────────────────────────────────────────────
import { useState, useEffect } from "react";
import { fetchProducts } from "../services/api";
import ProductCard from "../components/ProductCard";
import { FiSearch } from "react-icons/fi";

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch products whenever the search term changes (with debounce)
  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts(search);
    }, 300); // 300 ms debounce

    return () => clearTimeout(timer);
  }, [search]);

  const loadProducts = async (query) => {
    try {
      setLoading(true);
      const { data } = await fetchProducts(query);
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Search */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Our Products
        </h1>
        <p className="text-gray-500 mb-6">
          Browse our collection of eco-friendly products
        </p>

        {/* Search bar */}
        <div className="relative max-w-lg">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name…"
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : products.length === 0 ? (
        /* Empty state */
        <div className="text-center py-20">
          <p className="text-gray-400 text-lg">
            {search ? `No products found for "${search}"` : "No products available yet."}
          </p>
        </div>
      ) : (
        /* Product grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
