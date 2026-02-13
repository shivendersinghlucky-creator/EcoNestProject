// ──────────────────────────────────────────────
// Add Product Page – admin-only form
// ──────────────────────────────────────────────
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../services/api";
import toast from "react-hot-toast";
import { FiUpload, FiSave, FiArrowLeft } from "react-icons/fi";

const AddProduct = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    unitsAvailable: "",
    pricePerUnit: "",
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Validate form fields
  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Product name is required";
    if (!form.unitsAvailable || isNaN(form.unitsAvailable) || Number(form.unitsAvailable) < 0)
      errs.unitsAvailable = "Valid number of units is required";
    if (!form.pricePerUnit || isNaN(form.pricePerUnit) || Number(form.pricePerUnit) < 0)
      errs.pricePerUnit = "Valid price is required";
    if (!image) errs.image = "Product image is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear field error on change
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
      if (errors.image) setErrors({ ...errors, image: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append("name", form.name.trim());
    formData.append("unitsAvailable", form.unitsAvailable);
    formData.append("pricePerUnit", form.pricePerUnit);
    formData.append("image", image);

    setSubmitting(true);
    try {
      await createProduct(formData);
      toast.success("Product created successfully!");
      navigate("/admin");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        "Failed to create product";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate("/admin")}
        className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 transition"
      >
        <FiArrowLeft /> Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Add New Product</h1>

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
              placeholder="e.g. Organic Cotton T-Shirt"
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
              placeholder="e.g. 100"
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
              placeholder="e.g. 29.99"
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
              Product Image <span className="text-red-500">*</span>
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary-400 transition ${
                errors.image ? "border-red-400" : "border-gray-300"
              }`}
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
                  <p>Click to upload product image</p>
                  <p className="text-xs mt-1">JPEG, PNG, GIF, WebP – max 5 MB</p>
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
            {errors.image && <p className="text-red-500 text-sm mt-1">{errors.image}</p>}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
          >
            <FiSave />
            {submitting ? "Saving…" : "Save Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
