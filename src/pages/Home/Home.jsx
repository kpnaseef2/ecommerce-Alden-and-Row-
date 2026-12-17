import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ProductCard from "../../components/ProductCard/ProductCard";
import "./Home.css";

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const productsResponse = await axios.get(
          "http://localhost:3000/products"
        );
        const categoriesResponse = await axios.get(
          "http://localhost:3000/categories"
        );

        setProducts(productsResponse.data);
        setCategories(categoriesResponse.data);
      } catch {
        setError("Could not load data. Check that JSON Server is running.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const arrivalsById = new Map();

  for (const product of products) {
    const id = String(product.id);

    if (product.isNewArrival === true && !arrivalsById.has(id)) {
      arrivalsById.set(id, product);
    }
  }

  const newArrivals = Array.from(arrivalsById.values()).slice(0, 4);

  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero-content">
          <span>Alden & Row</span>
          <h1>Everyday style. Timeless elegance.</h1>
          <p>Explore our collection of men's shirts.</p>

          <Link to="/products" className="shop-btn">
            Shop Now
          </Link>
        </div>
      </section>

      <section className="categories">
        <h2>Shop By Category</h2>
        <p>Find your perfect style</p>

        {loading && <p role="status">Loading categories...</p>}
        {error && <p role="alert">{error}</p>}

        {!loading && !error && (
          <div className="category-grid">
            {categories.map((category) => {
              // "Linen Shirts" becomes "Linen".
              const categoryName = category.name.trim().replace(/ shirts$/i, "");

              return (
                <Link
                  key={category.id ?? category.name}
                  to={`/products?category=${encodeURIComponent(categoryName)}`}
                  className="category-card"
                >
                  <div className="category-image">
                    <img src={category.image} alt="" />
                  </div>

                  <h3>{categoryName} Shirts</h3>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {!loading && !error && (
        <section className="new-arrivals">
          <h2>New Arrivals</h2>

          {newArrivals.length === 0 ? (
            <p>No new arrivals yet.</p>
          ) : (
            <div className="arrival-grid">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <Link to="/products" className="view-all-btn">
            View All Products
          </Link>
        </section>
      )}
    </main>
  );
}

export default Home;