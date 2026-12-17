
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart } from "lucide-react";

import {
  addToWishlist,
  removeFromWishlist,
} from "../../redux/slices/wishlistSlice";
 
import "./ProductCard.css";

function ProductCard({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  // Get only the logged-in user's wishlist
  const wishlistItems = useSelector((state) => {
    if (!user?.id) return [];

    return state.wishlist.items[String(user.id)] || [];
  });

  const [failedImage, setFailedImage] = useState(null);

  const isWishlisted = wishlistItems.some(
    (item) => String(item.id) === String(product.id)
  );

  const showImage =
    product.image && failedImage !== product.image;

  function handleWishlist() {
    if (!user?.id) {
      navigate("/login");
      return;
    }

    if (!isWishlisted) {
      dispatch(
        addToWishlist({
          userId: user.id,
          product,
        })
      );
    } else {
      dispatch(
        removeFromWishlist({
          userId: user.id,
          productId: product.id,
        })
      );
    }
  }

  return (
    <article className="product-card">
      <div className="product-image">
        <Link to={`/products/${product.id}`}>
          {showImage ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={() => setFailedImage(product.image)}
            />
          ) : (
            <div className="product-image-fallback">
              Image unavailable
            </div>
          )}
        </Link>

        <button
          className={`wishlist-btn ${
            isWishlisted ? "active" : ""
          }`}
          type="button"
          onClick={handleWishlist}
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
        >
          <Heart
            size={20}
            fill={isWishlisted ? "red" : "none"}
            color={isWishlisted ? "red" : "currentColor"}
          />
        </button>
      </div>

      <div className="product-info">
        <p>{product.category}</p>

        <h3>
          <Link to={`/products/${product.id}`}>
            {product.name}
          </Link>
        </h3>

        <h4>
          ₹{Number(product.price).toLocaleString("en-IN")}
        </h4>
        
      </div>
    </article>
  );
}

export default ProductCard;
