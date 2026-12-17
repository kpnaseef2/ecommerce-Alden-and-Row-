
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  addAdminProduct,
  updateAdminProduct,
} from "../../redux/adminSlices/adminProductSlice";

import {
  addCategory,
  fetchCategories,
} from "../../redux/adminSlices/categorySlice";

import "./ProductForm.css";

const availableSizes = ["XS", "S", "M", "L", "XL", "XXL"];

function ProductForm({ product, onClose }) {
  const dispatch = useDispatch();

  const { items: categories = [], loading: categoriesLoading = false } =
    useSelector((state) => state.categories);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    image: "",
    description: "",
    sizes: [],
  });

  const [newCategory, setNewCategory] = useState("");
  const [saving, setSaving] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        category: product.category || "",
        price: product.price ?? "",
        stock: product.stock ?? "",
        image: product.image || "",
        description: product.description || "",
        sizes: product.sizes || [],
      });
    }
  }, [product]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Select or remove product size
  const handleSizeChange = (size) => {
    setFormData((previous) => ({
      ...previous,
      sizes: previous.sizes.includes(size)
        ? previous.sizes.filter((item) => item !== size)
        : [...previous.sizes, size],
    }));
  };

  const handleAddCategory = async () => {
    const name = newCategory.trim();

    if (!name) return;

    setAddingCategory(true);

    try {
      const createdCategory = await dispatch(addCategory({ name })).unwrap();

      setFormData((previous) => ({
        ...previous,
        category: createdCategory?.name || name,
      }));

      setNewCategory("");
      await dispatch(fetchCategories());
    } catch (error) {
      alert(typeof error === "string" ? error : "Could not add category.");
    } finally {
      setAddingCategory(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.sizes.length === 0) {
      alert("Please select at least one size.");
      return;
    }

    setSaving(true);

    const productData = {
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
      sizes: formData.sizes,
    };

    try {
      if (product) {
        await dispatch(
          updateAdminProduct({
            id: product.id,
            product: productData,
          })
        ).unwrap();
      } else {
        await dispatch(addAdminProduct(productData)).unwrap();
      }

      onClose();
    } catch (error) {
      alert(typeof error === "string" ? error : "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="product-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
      >
        <h2 id="product-form-title">
          {product ? "Edit Product" : "Add New Product"}
        </h2>

        <form onSubmit={handleSubmit}>
          <label htmlFor="product-name">Product Name</label>
          <input
            id="product-name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label htmlFor="product-category">Category</label>
          <select
            id="product-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            disabled={categoriesLoading}
          >
            <option value="">
              {categoriesLoading ? "Loading categories..." : "Select Category"}
            </option>

            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>

          <div className="add-category-inline">
            <input
              type="text"
              value={newCategory}
              onChange={(event) => setNewCategory(event.target.value)}
              placeholder="Enter a new category"
              aria-label="New category name"
            />

            <button
              type="button"
              onClick={handleAddCategory}
              disabled={!newCategory.trim() || addingCategory}
            >
              {addingCategory ? "Adding..." : "+ Add Category"}
            </button>
          </div>

          <label htmlFor="product-price">Price</label>
          <input
            id="product-price"
            type="number"
            name="price"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            required
          />

          <label htmlFor="product-stock">Stock</label>
          <input
            id="product-stock"
            type="number"
            name="stock"
            min="0"
            step="1"
            value={formData.stock}
            onChange={handleChange}
            required
          />

          {/* Product Sizes */}
          <label>Available Sizes</label>

          <div className="product-size-options">
            {availableSizes.map((size) => (
              <label key={size} className="product-size-option">
                <input
                  type="checkbox"
                  checked={formData.sizes.includes(size)}
                  onChange={() => handleSizeChange(size)}
                />
                <span>{size}</span>
              </label>
            ))}
          </div>

          <label htmlFor="product-image">Image URL</label>
          <input
            id="product-image"
            type="url"
            name="image"
            placeholder="https://example.com/image.jpg"
            value={formData.image}
            onChange={handleChange}
            required
          />

          <label htmlFor="product-description">Description</label>
          <textarea
            id="product-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
          />

          <div className="product-form-actions">
            <button type="button" onClick={onClose}>
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || categoriesLoading || addingCategory}
            >
              {saving
                ? "Saving..."
                : product
                  ? "Update Product"
                  : "Add Product"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ProductForm;
