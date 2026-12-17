
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchAdminProducts,
  deleteAdminProduct,
} from "../../redux/adminSlices/adminProductSlice";

import ProductForm from "./ProductForm";

import "./AdminProducts.css";

const ITEMS_PER_PAGE = 10;

function AdminProducts() {
  const dispatch = useDispatch();

  const { products, loading, error } = useSelector(
    (state) => state.adminProducts
  );

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchAdminProducts());
  }, [dispatch]);

  // Add Product
  const handleAdd = () => {
    setEditProduct(null);
    setShowForm(true);
  };

  // Edit Product
  const handleEdit = (product) => {
    setEditProduct(product);
    setShowForm(true);
  };

  // Delete Product
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (confirmDelete) {
      try {
        await dispatch(deleteAdminProduct(id)).unwrap();
      } catch (error) {
        alert(error);
      }
    }
  };

  // Search Products
  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase())
  );

  // Reset page when searching
  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  // Pagination calculations
  const totalPages = Math.ceil(
    filteredProducts.length / ITEMS_PER_PAGE
  );

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;

  const currentProducts = filteredProducts.slice(
    startIndex,
    endIndex
  );

  // Keep page valid when products are deleted
  useEffect(() => {
    if (totalPages === 0) {
      if (currentPage !== 1) setCurrentPage(1);
    } else if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Change page
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="admin-products-page">

      {/* HEADER */}

      <div className="products-heading">
        <div>
          <h2>Products</h2>
          <p>Manage your store products</p>
        </div>

        <button onClick={handleAdd}>
          + Add Product
        </button>
      </div>

      {/* SEARCH */}

      <div className="products-toolbar">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={handleSearch}
        />
      </div>

      {/* LOADING */}

      {loading && <p>Loading products...</p>}

      {/* ERROR */}

      {error && <p className="admin-error">{error}</p>}

      {/* PRODUCT TABLE */}

      {!loading && !error && (
        <>
          <div className="products-table-wrapper">

            <table className="admin-products-table">

              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {currentProducts.length > 0 ? (
                  currentProducts.map((product) => (
                    <tr key={product.id}>

                      <td>
                        <img
                          src={product.image}
                          alt={product.name}
                          className="admin-product-image"
                        />
                      </td>

                      <td>{product.name}</td>

                      <td>{product.category}</td>

                      <td>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </td>

                      <td>{product.stock ?? "N/A"}</td>

                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(product.id)}
                        >
                          Delete
                        </button>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="no-products">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          {/* PAGINATION */}

          {totalPages > 1 && (
            <div className="admin-pagination">

              <button
                className="pagination-btn"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                Previous
              </button>

              <div className="pagination-numbers">

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    key={page}
                    className={`pagination-number ${
                      currentPage === page ? "active" : ""
                    }`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                ))}

              </div>

              <button
                className="pagination-btn"
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Next
              </button>

            </div>
          )}

          {/* PAGINATION INFO */}

          <div className="pagination-info">
            Showing{" "}
            {filteredProducts.length === 0 ? 0 : startIndex + 1}
            {" - "}
            {Math.min(endIndex, filteredProducts.length)}
            {" of "}
            {filteredProducts.length} products
          </div>
        </>
      )}

      {/* PRODUCT FORM */}

      {showForm && (
        <ProductForm
          product={editProduct}
          onClose={() => setShowForm(false)}
        />
      )}

    </div>
  );
}

export default AdminProducts;
