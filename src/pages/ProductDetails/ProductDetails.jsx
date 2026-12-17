
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  addToCart,
  fetchUserCart,
} from "../../redux/slices/cartSlice";

import "./ProductDetails.css";

const EMPTY_CART = [];

function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  // Get this user's cart
  const cartItems = useSelector((state) => {
    if (!user?.id) return EMPTY_CART;

    return state.cart.items[String(user.id)] || EMPTY_CART;
  });

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);
  const [adding, setAdding] = useState(false);

  // Fetch user cart from JSON Server
  useEffect(() => {
    if (user?.id) {
      dispatch(fetchUserCart(user.id));
    }
  }, [user?.id, dispatch]);

  // Load product
  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setImageFailed(false);

        const response = await axios.get(
          `http://localhost:3000/products/${encodeURIComponent(id)}`
        );

        setProduct(response.data);
      } catch (err) {
        console.error("Could not load product:", err);
        setError(
          "Could not load this shirt. Check that JSON Server is running."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <main className="product-details-page">
        <Link to="/products">← Back to Products</Link>
        <p>Loading shirt...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="product-details-page">
        <Link to="/products">← Back to Products</Link>
        <p role="alert">{error || "Product not found."}</p>
      </main>
    );
  }

  const sizes = product.sizes || [];
  const stock = Number(product.stock) || 0;

  // Calculate quantity already in cart
  let quantityAlreadyInCart = 0;

  for (const item of cartItems) {
    if (String(item.id) === String(product.id)) {
      quantityAlreadyInCart += Number(item.quantity) || 0;
    }
  }

  const availableStock = Math.max(
    0,
    stock - quantityAlreadyInCart
  );

  const isSizeSelected = sizes.includes(selectedSize);

  const canAddToCart =
    Boolean(user?.id) &&
    isSizeSelected &&
    quantity > 0 &&
    quantity <= availableStock &&
    stock > 0;

  const canBuyNow =
    Boolean(user?.id) &&
    isSizeSelected &&
    quantity > 0 &&
    quantity <= stock &&
    stock > 0;

  // Add to Cart
  async function handleAddToCart() {
    if (!user?.id) {
      navigate("/login");
      return;
    }

    if (!canAddToCart || adding) return;

    try {
      setAdding(true);

      await dispatch(
        addToCart({
          userId: user.id,
          product: {
            id: String(product.id),
            name: product.name,
            image: product.image,
            price: Number(product.price),
            size: selectedSize,
            quantity,
            stock,
          },
        })
      ).unwrap();

    
    } catch (err) {
      console.error("Add to cart failed:", err);
      alert("Could not add product to cart. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  // Buy Now - Direct Checkout
  function handleBuyNow() {
    if (!user?.id) {
      navigate("/login");
      return;
    }

    if (!isSizeSelected) {
      alert("Please select a shirt size.");
      return;
    }

    if (stock <= 0 || quantity > stock) {
      alert("Selected quantity is not available.");
      return;
    }

    const buyNowProduct = {
      id: String(product.id),
      name: product.name,
      image: product.image,
      price: Number(product.price),
      size: selectedSize,
      quantity,
      stock,
    };

    navigate("/checkout", {
      state: {
        buyNowItems: [buyNowProduct],
      },
    });
  }

  // Decrease quantity
  function decreaseQuantity() {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  }

  // Increase quantity
  function increaseQuantity() {
    if (quantity < stock) {
      setQuantity((prev) => prev + 1);
    }
  }

  // Add to Cart button text
  let buttonText = "ADD TO CART";

  if (!user?.id) {
    buttonText = "LOGIN TO ADD TO CART";
  } else if (adding) {
    buttonText = "ADDING...";
  } else if (stock <= 0) {
    buttonText = "OUT OF STOCK";
  } else if (!selectedSize) {
    buttonText = "CHOOSE A SIZE";
  } else if (availableStock <= 0 || quantity > availableStock) {
    buttonText = "STOCK UNAVAILABLE";
  }

  // Buy Now button text
  let buyNowText = "BUY NOW";

  if (!user?.id) {
    buyNowText = "LOGIN TO BUY";
  } else if (stock <= 0) {
    buyNowText = "OUT OF STOCK";
  } else if (!selectedSize) {
    buyNowText = "CHOOSE A SIZE";
  }

  return (
    <main className="product-details-page">
      <div className="product-details-grid">

        <div className="product-details-image">
          {product.image && !imageFailed ? (
            <img
              src={product.image}
              alt={product.name}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <p>Image unavailable.</p>
          )}

          <Link to="/products" className="back-to-shop">
            ← Back to Products
          </Link>
        </div>

        <div className="product-details-info">
          <h1>{product.name}</h1>

          <strong className="product-details-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </strong>

          <p className={stock > 0 ? "in-stock" : "out-of-stock"}>
            {stock > 0 ? `In stock (${stock})` : "Out of stock"}
          </p>

          {availableStock === 0 && stock > 0 && (
            <p>All available units are already in your cart.</p>
          )}

          <dl className="product-specs">
            <div>
              <dt>Brand</dt>
              <dd>{product.brand || "Not specified"}</dd>
            </div>

            <div>
              <dt>Category</dt>
              <dd>{product.category || "Not specified"}</dd>
            </div>

            <div>
              <dt>Material</dt>
              <dd>{product.material || "Not specified"}</dd>
            </div>

            {product.style && (
              <div>
                <dt>Style</dt>
                <dd>{product.style}</dd>
              </div>
            )}
          </dl>

          {product.isNewArrival && (
            <p className="product-details-badge">
              New Arrival
            </p>
          )}

          {product.description && (
            <p>{product.description}</p>
          )}

          {/* Size Selection */}
          {sizes.length > 0 ? (
            <div className="product-size">
              <label htmlFor="shirt-size">
                Shirt size
              </label>

              <select
                id="shirt-size"
                value={selectedSize}
                onChange={(event) =>
                  setSelectedSize(event.target.value)
                }
              >
                <option value="">Choose a size</option>

                {sizes.map((shirtSize) => (
                  <option key={shirtSize} value={shirtSize}>
                    {shirtSize}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p>No sizes available.</p>
          )}

          {/* Quantity */}
          {stock > 0 && sizes.length > 0 && (
            <div className="product-quantity">
              <span>Quantity</span>

              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={decreaseQuantity}
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= stock}
                onClick={increaseQuantity}
              >
                +
              </button>
            </div>
          )}

          {/* Add to Cart */}
          <button
            type="button"
            className="add-to-cart-btn"
            disabled={user?.id ? !canAddToCart || adding : false}
            onClick={handleAddToCart}
          >
            {buttonText}
          </button>

          {/* Buy Now */}
          <button
            type="button"
            className="buy-now-btn"
            disabled={user?.id ? !canBuyNow : false}
            onClick={handleBuyNow}
          >
            {buyNowText}
          </button>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
