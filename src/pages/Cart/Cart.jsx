
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import {
  fetchUserCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
} from "../../redux/slices/cartSlice";

import "./Cart.css";

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  // Fetch cart from JSON Server
  useEffect(() => {
    if (user?.id) {
      dispatch(fetchUserCart(user.id));
    }
  }, [user?.id, dispatch]);

  // Get logged-in user's cart
  const cartItems = useSelector((state) => {
    if (!user?.id) return [];

    return state.cart.items[String(user.id)] || [];
  });

  const loading = useSelector((state) =>state.cart.loading);

  const total = cartItems.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity),
    0
  );

  // Increase quantity
  const handleIncrease = (id, size) => {
    dispatch(
      increaseQuantity({
        userId: user.id,
        id,
        size,
      })
    );
  };

  // Decrease quantity
  const handleDecrease = (id, size) => {
    dispatch(
      decreaseQuantity({
        userId: user.id,
        id,
        size,
      })
    );
  };

  // Remove product
  const handleRemove = (id, size) => {
    dispatch(
      removeFromCart({
        userId: user.id,
        id,
        size,
      })
    );
  };

  // Checkout
  const handleCheckout = () => {
    navigate("/checkout");
  };

  return (
    <div className="cart-background">
      <div className="cart-page">
        <h1>Shopping Cart</h1>

        {loading ? (
          <p>Loading your cart...</p>
        ) : cartItems.length === 0 ? (
          <div className="empty-cart">
            <h2>Your Cart is Empty</h2>

            <p>
              You haven't added any products to your cart yet.
            </p>

            <Link to="/products" className="cart-continue">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-list">
              {cartItems.map((item) => {
                const size = item.size || item.selectedSize;

                return (
                  <div
                    className="cart-item"
                    key={`${item.id}-${size || "default"}`}
                  >
                    <img
                      src={item.image || item.imageUrl}
                      alt={item.title || item.name}
                    />

                    <div className="cart-item-info">
                      <h2>{item.title || item.name}</h2>

                      <p>
                        <strong>Price:</strong>{" "}
                        ₹{Number(item.price).toLocaleString("en-IN")}
                      </p>

                      <p>
                        <strong>Size:</strong>{" "}
                        {size || "Standard"}
                      </p>

                      <p>
                        <strong>Quantity:</strong>{" "}
                        {item.quantity}
                      </p>

                      <div className="cart-quantity">
                        <button
                          type="button"
                          onClick={() => handleDecrease(item.id, size)}
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() => handleIncrease(item.id, size)}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="cart-remove"
                        onClick={() => handleRemove(item.id, size)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-total">
              Total Amount: ₹
              {total.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>

            <Link to="/products" className="cart-continue">
              ← Continue Shopping
            </Link>

            <button
              type="button"
              className="cart-checkout-btn"
              onClick={handleCheckout}
            >
              Proceed to Checkout →
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Cart;
