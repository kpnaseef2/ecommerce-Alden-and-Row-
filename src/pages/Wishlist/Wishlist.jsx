
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import {
  fetchWishlist,
  removeFromWishlist,
} from "../../redux/slices/wishlistSlice";

import {
  addToCart,
} from "../../redux/slices/cartSlice";

import "./Wishlist.css";

function Wishlist() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const {
    loading,
    error,
  } = useSelector((state) => state.wishlist);

  // Fetch wishlist from JSON Server
  useEffect(() => {
    if (user?.id) {
      dispatch(fetchWishlist(user.id));
    }
  }, [dispatch, user?.id]);

  // Get current user's wishlist
  const wishlistItems = useSelector((state) => {
    if (!user?.id) return [];

    return state.wishlist.items[String(user.id)] || [];
  });

  // Remove product
  async function handleRemove(productId) {
    if (!user?.id) return;

    try {
      await dispatch(
        removeFromWishlist({
          userId: user.id,
          productId,
        })
      ).unwrap();
    } catch (error) {
      console.error("Remove wishlist error:", error);
    }
  }

  // Move product to cart
  async function handleAddToCart(product) {
    if (!user?.id) {
      navigate("/login");
      return;
    }

    const selectedSize =
      product.sizes?.[0] || product.size || "M";

    try {
      // First add product to cart
      dispatch(
        addToCart({
          userId: user.id,
          product: {
            ...product,
            size: selectedSize,
            quantity: 1,
          },
        })
      );

      // Then remove from wishlist
      await dispatch(
        removeFromWishlist({
          userId: user.id,
          productId: product.id,
        })
      ).unwrap();

    } catch (error) {
      console.error("Wishlist update error:", error);
    }
  }

  if (loading) {
    return (
      <div className="wishlist-page">
        <h2>Loading Wishlist...</h2>
      </div>
    );
  }

  return (
    <div className="wishlist-page">

      <div className="wishlist-heading">
        <div>
          <h1>My Wishlist</h1>

          <p>
            Your favourite styles, saved for later.
          </p>
        </div>

        <span>{wishlistItems.length} Items</span>
      </div>

      {error && (
        <p className="wishlist-error">
          {error}
        </p>
      )}

      {wishlistItems.length === 0 ? (
        <div className="empty-wishlist">
          <Heart size={55} />

          <h2>Your Wishlist is Empty</h2>

          <p>
            You haven't saved any favourite products yet.
          </p>

          <Link to="/products">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="wishlist-grid">

          {wishlistItems.map((product) => (
            <div
              className="wishlist-card"
              key={product.id}
            >

              <div className="wishlist-image">

                <img
                  src={product.image}
                  alt={product.name}
                />

                <button
                  type="button"
                  className="remove-wishlist"
                  onClick={() =>
                    handleRemove(product.id)
                  }
                  aria-label="Remove from wishlist"
                >
                  <Heart
                    size={20}
                    fill="currentColor"
                  />
                </button>

              </div>

              <div className="wishlist-info">

                <h3>{product.name}</h3>

                <p className="wishlist-category">
                  {product.category}
                </p>

                <h4>
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </h4>

                <div className="wishlist-buttons">

                  <button
                    type="button"
                    className="wishlist-cart-btn"
                    onClick={() =>
                      handleAddToCart(product)
                    }
                  >
                    <ShoppingBag size={17} />
                    Add to Cart
                  </button>

                  <button
                    type="button"
                    className="wishlist-delete-btn"
                    onClick={() =>
                      handleRemove(product.id)
                    }
                    aria-label="Delete product"
                  >
                    <Trash2 size={18} />
                  </button>

                </div>

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default Wishlist;
