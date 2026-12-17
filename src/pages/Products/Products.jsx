
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../../components/ProductCard/ProductCard";

import { fetchProducts } from "../../redux/slices/productSlice";
import { fetchCategories } from "../../redux/adminSlices/categorySlice";

import "./Products.css";

function Products() {
  const dispatch = useDispatch();

  const { items, loading, error } = useSelector(
    (state) => state.products
  );

  const {
    items: categories,
    loading: categoriesLoading,
  } = useSelector((state) => state.categories);

  const [searchParams, setSearchParams] = useSearchParams();

  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("");

  const productsPerPage = 5;

  const searchText = searchParams.get("search") || "";
  const categoryFromUrl = searchParams.get("category");

  // Fetch products and categories
  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  // Check whether selected category exists
  const categoryExists = categories.some(
    (category) =>
      category.name.toLowerCase() ===
      categoryFromUrl?.toLowerCase()
  );

  const currentCategory = categoryExists
    ? categories.find(
        (category) =>
          category.name.toLowerCase() ===
          categoryFromUrl.toLowerCase()
      ).name
    : "All Categories";

  // Copy products
  let visibleProducts = [...items];

  // GLOBAL SEARCH
  if (searchText.trim() !== "") {
    visibleProducts = visibleProducts.filter((product) => {
      const productDetails = `
        ${product.id}
        ${product.name}
        ${product.category}
        ${product.brand}
        ${product.description}
        ${product.price}
        ${product.color}
        ${product.colors}
        ${product.size}
        ${product.sizes}
      `;

      return productDetails
        .toLowerCase()
        .includes(searchText.trim().toLowerCase());
    });
  }

  // CATEGORY FILTER
  if (currentCategory !== "All Categories") {
    visibleProducts = visibleProducts.filter(
      (product) =>
        product.category?.toLowerCase() ===
        currentCategory.toLowerCase()
    );
  }

  // PRICE LOW TO HIGH
  if (sortBy === "price-low") {
    visibleProducts.sort(
      (a, b) => Number(a.price) - Number(b.price)
    );
  }

  // PRICE HIGH TO LOW
  if (sortBy === "price-high") {
    visibleProducts.sort(
      (a, b) => Number(b.price) - Number(a.price)
    );
  }

  // Pagination
  const totalPages = Math.ceil(
    visibleProducts.length / productsPerPage
  );

  const startIndex = (currentPage - 1) * productsPerPage;

  const currentProducts = visibleProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, currentCategory, sortBy]);

  // Category change
  function handleCategoryChange(event) {
    const selectedCategory = event.target.value;

    const newParams = new URLSearchParams(searchParams);

    if (selectedCategory === "All Categories") {
      newParams.delete("category");
    } else {
      newParams.set("category", selectedCategory);
    }

    setSearchParams(newParams);
  }

  // Sorting
  function handleSortChange(event) {
    setSortBy(event.target.value);
    setCurrentPage(1);
  }

  // Next page
  function nextPage() {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  }

  // Previous page
  function previousPage() {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  }

  return (
    <main className="products-page">

      {/* FILTER TOOLBAR */}

      <div className="products-toolbar">

        {/* DYNAMIC CATEGORY FILTER */}

        <select
          className="filter-select"
          value={currentCategory}
          onChange={handleCategoryChange}
          aria-label="Filter by category"
          disabled={categoriesLoading}
        >   
          <option value="All Categories">
            {categoriesLoading
              ? "Loading categories..."
              : "All Categories"}
          </option>

          {categories.map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>

        {/* PRICE SORTING */}

        <select
          className="filter-select"
          value={sortBy}
          onChange={handleSortChange}
          aria-label="Sort products by price"
        >
          <option value="">Sort By</option>

          <option value="price-low">
            Price: Low to High
          </option>

          <option value="price-high">
            Price: High to Low
          </option>
        </select>

      </div>

      {/* HEADING */}

      <h1>
        {currentCategory === "All Categories"
          ? "All Shirts"
          : `${currentCategory} Shirts`}
      </h1>

      {/* LOADING */}

      {loading && (
        <p className="products-message">
          Loading products...
        </p>
      )}

      {/* ERROR */}

      {error && (
        <p className="products-error">
          {String(error)}
        </p>
      )}

      {/* PRODUCTS */}

      {!loading && !error && (
        <>
          {visibleProducts.length === 0 ? (
            <div className="no-products">
              <h2>No Products Found</h2>
              <p>
                Try searching with another keyword.
              </p>
            </div>
          ) : (
            <>
              <p className="product-count">
                {visibleProducts.length} Products Found
              </p>

              {/* PRODUCT GRID */}

              <div className="products-grid">
                {currentProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    
                  />
                  
                ))}
                
              </div>
   
              {/* PAGINATION */}

              {totalPages > 1 && (
                <div className="pagination">

                  <button
                    onClick={previousPage}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>

                  <span>
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    onClick={nextPage}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>

                </div>
              )}
            </>
          )}
        </>
      )}

    </main>
  );
}

export default Products;
