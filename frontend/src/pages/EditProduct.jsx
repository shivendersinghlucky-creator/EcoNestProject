// ──────────────────────────────────────────────
// Edit Product Page – admin-only form
// ──────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchProductById, updateProduct } from "../services/api";
import toast from "react-hot-toast";
import { FiUpload, FiSave, FiArrowLeft } from "react-icons/fi";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    unitsAvailable: "",
    pricePerUnit: "",
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  // Load existing product data
  useEffect(() => {
    const loadProduct = async () => {
      try {
        const { data } = await fetchProductById(id);
        setForm({
          name: data.name,
          unitsAvailable: data.unitsAvailable.toString(),
          pricePerUnit: data.pricePerUnit.toString(),
        });
        setImagePreview(data.image);
      } catch (err) {
        toast.error("Product not found");
        navigate("/admin");
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id, navigate]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Product name is required";
    if (!form.unitsAvailable || isNaN(form.unitsAvailable) || Number(form.unitsAvailable) < 0)
      errs.unitsAvailable = "Valid number of units is required";
    if (!form.pricePerUnit || isNaN(form.pricePerUnit) || Number(form.pricePerUnit) < 0)
      errs.pricePerUnit = "Valid price is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append("name", form.name.trim());
    formData.append("unitsAvailable", form.unitsAvailable);
    formData.append("pricePerUnit", form.pricePerUnit);
    if (image) formData.append("image", image);

    setSubmitting(true);
    try {
      await updateProduct(id, formData);
      toast.success("Product updated successfully!");
      navigate("/admin");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        "Failed to update product";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate("/admin")}
        className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 transition"
      >
        <FiArrowLeft /> Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Product</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Product Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${
                errors.name ? "border-red-400" : "border-gray-300"
              }`}
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* Units Available */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Units Available <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="unitsAvailable"
              value={form.unitsAvailable}
              onChange={handleChange}
              min="0"
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${
                errors.unitsAvailable ? "border-red-400" : "border-gray-300"
              }`}
            />
            {errors.unitsAvailable && (
              <p className="text-red-500 text-sm mt-1">{errors.unitsAvailable}</p>
            )}
          </div>

          {/* Price per Unit */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Price per Unit ($) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="pricePerUnit"
              value={form.pricePerUnit}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition ${
                errors.pricePerUnit ? "border-red-400" : "border-gray-300"
              }`}
            />
            {errors.pricePerUnit && (
              <p className="text-red-500 text-sm mt-1">{errors.pricePerUnit}</p>
            )}
          </div>

          {/* Product Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product Image
            </label>
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary-400 transition"
              onClick={() => document.getElementById("imageInput").click()}
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="mx-auto h-40 object-contain rounded-lg"
                />
              ) : (
                <div className="text-gray-400">
                  <FiUpload className="mx-auto text-3xl mb-2" />
                  <p>Click to upload a new image</p>
                </div>
              )}
            </div>
            <input
              id="imageInput"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            <p className="text-xs text-gray-400 mt-1">
              Leave empty to keep the current image
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
          >
            <FiSave />
            {submitting ? "Updating…" : "Update Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;
