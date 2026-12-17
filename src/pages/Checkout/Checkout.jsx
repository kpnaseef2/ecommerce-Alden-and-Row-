
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

import {
  clearCart,
  fetchUserCart, 
} from "../../redux/slices/cartSlice";

import { fetchProducts } from "../../redux/slices/productSlice";

import "./Checkout.css";

const API_URL = "http://localhost:3000";

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const user = useSelector((state) => state.auth.user);

  // Get logged-in user's cart
  const cartItems = useSelector((state) => {
    if (!user?.id) return [];

    return state.cart.items[String(user.id)] || [];
  });

  // Check whether checkout came from Buy Now
  const buyNowItems = location.state?.buyNowItems;

  const isBuyNow = Array.isArray(buyNowItems);

  // Choose checkout products
  const checkoutItems = isBuyNow ? buyNowItems : cartItems;

  // Fetch cart when normal cart checkout opens
  useEffect(() => {
    if (user?.id && !isBuyNow) {
      dispatch(fetchUserCart(user.id));
    }
  }, [user?.id, isBuyNow, dispatch]);

  // Form details
  const [formData, setFormData] = useState({
    fullName: "",
    email: user?.email || "",
    phone: "",
    address: "",
    paymentMethod: "Cash on Delivery",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Calculate total
  const total = checkoutItems.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity),
    0
  );

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Place order
  async function handlePlaceOrder(event) {
    event.preventDefault();

    setError("");

    if (!user?.id) {
      setError("Please login before placing an order.");
      return;
    }

    if (checkoutItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (
      !formData.fullName.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim()
    ) {
      setError("Please fill in all delivery details.");
      return;
    }

    setLoading(true);

    const stockChanges = [];
    let orderSaved = false;

    try {
      // STEP 1: Check user status
      const userResponse = await axios.get(
        `${API_URL}/users/${encodeURIComponent(String(user.id))}`
      );

      const latestUser = userResponse.data;

      if (latestUser.isBlocked === true) {
        setError(
          "Your account has been blocked. Please contact the administrator."
        );
        return;
      }

      // STEP 2: Validate and calculate quantities
      const quantities = {};

      checkoutItems.forEach((item) => {
        const productId = String(item.id);
        const quantity = Number(item.quantity);

        if (!Number.isFinite(quantity) || quantity <= 0) {
          throw new Error("Invalid product quantity.");
        }

        quantities[productId] =
          (quantities[productId] || 0) + quantity;
      });

      // STEP 3: Check latest product stock
      const productsToUpdate = [];

      for (const productId in quantities) {
        const response = await axios.get(
          `${API_URL}/products/${encodeURIComponent(productId)}`
        );

        const product = response.data;
        const currentStock = Number(product.stock || 0);
        const orderedQuantity = quantities[productId];

        if (orderedQuantity > currentStock) {
          throw new Error(
            `Not enough stock for ${product.name}. Only ${currentStock} left.`
          );
        }

        productsToUpdate.push({
          id: productId,
          oldStock: currentStock,
          newStock: currentStock - orderedQuantity,
        });
      }

      // STEP 4: Update product stock
      for (const product of productsToUpdate) {
        await axios.patch(
          `${API_URL}/products/${encodeURIComponent(product.id)}`,
          {
            stock: product.newStock,
          }
        );

        stockChanges.push(product);
      }

      // STEP 5: Prepare order data
      const orderData = {
        userId: user.id,
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        paymentMethod: formData.paymentMethod,

        items: checkoutItems.map((item) => ({
          ...item,
          price: Number(item.price),
          quantity: Number(item.quantity),
        })),

        total,
        status: "Pending",
        stockAdjusted: true,
        stockRestored: false,
        createdAt: new Date().toISOString(),
      };

      // STEP 6: Save order
      await axios.post(`${API_URL}/orders`, orderData);

      orderSaved = true;

      // STEP 7: Clear cart only for normal cart checkout
      // Buy Now should not clear the user's existing cart
      if (!isBuyNow) {
        try {
          await dispatch(clearCart(user.id)).unwrap();
        } catch (clearError) {
          console.error("Cart clearing failed:", clearError);
        }
      }

      // STEP 8: Refresh products
      dispatch(fetchProducts());

      // STEP 9: Navigate to Orders
      navigate("/orders", {
        state: { orderSuccess: true },
      });

    } catch (err) {
      console.error("Order Error:", err);

      // Restore stock only if order was NOT saved
      if (!orderSaved) {
        for (const product of stockChanges.reverse()) {
          try {
            await axios.patch(
              `${API_URL}/products/${encodeURIComponent(product.id)}`,
              {
                stock: product.oldStock,
              }
            );
          } catch (restoreError) {
            console.error("Stock restoration failed:", restoreError);
          }
        }
      }

      if (err.response?.status === 404) {
        setError(
          "Unable to verify your account or product. Please login again."
        );
      } else {
        setError(
          err.response
            ? "Unable to place order. Please try again."
            : err.message || "Unable to place order. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="checkout-page">

      <Link to="/cart" className="back-to-cart">
        ← Back to Cart
      </Link>

      <h1>Checkout</h1>

      <div className="checkout-grid">

        {/* ORDER SUMMARY */}

        <div className="checkout-card order-summary">

          <h2>Order Summary</h2>

          {checkoutItems.length === 0 ? (
            <div className="empty-checkout">
              <h3>Your cart is empty</h3>
              <Link to="/products">Continue Shopping</Link>
            </div>
          ) : (
            <>
              <div className="checkout-items">

                {checkoutItems.map((item) => (
                  <div
                    className="checkout-item"
                    key={`${item.id}-${item.size || "default"}`}
                  >

                    <img
                      src={item.image || item.imageUrl}
                      alt={item.name || item.title || "Product"}
                      className="checkout-product-image"
                    />

                    <div className="checkout-product-info">

                      <h3>{item.name || item.title}</h3>

                      <p>
                        Size: {item.size || "Standard"}
                      </p>

                      <p>
                        Quantity: {item.quantity}
                      </p>

                      <strong>
                        ₹
                        {(
                          Number(item.price) *
                          Number(item.quantity)
                        ).toLocaleString("en-IN")}
                      </strong>

                    </div>

                  </div>
                ))}

              </div>

              <div className="checkout-total">
                <span>Total Amount</span>

                <strong>
                  ₹{total.toLocaleString("en-IN")}
                </strong>
              </div>
            </>
          )}

        </div>

        {/* DELIVERY DETAILS */}

        <div className="checkout-card delivery-card">

          <h2>Delivery Details</h2>

          <form onSubmit={handlePlaceOrder}>

            {/* FULL NAME */}

            <div className="form-group">

              <label htmlFor="fullName">
                Full Name
              </label>

              <input
                id="fullName"
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />

            </div>

            {/* EMAIL */}

            <div className="form-group">

              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={handleChange}
                required
              />

            </div>

            {/* PHONE */}

            <div className="form-group">

              <label htmlFor="phone">
                Phone Number
              </label>

              <input
                id="phone"
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                pattern="[0-9]{10}"
                maxLength={10}
                required
              />

            </div>

            {/* ADDRESS */}

            <div className="form-group">

              <label htmlFor="address">
                Shipping Address
              </label>

              <textarea
                id="address"
                name="address"
                placeholder="Enter your complete shipping address"
                value={formData.address}
                onChange={handleChange}
                required
              />

            </div>

            {/* PAYMENT METHOD */}

            <div className="form-group">

              <label htmlFor="paymentMethod">
                Payment Method
              </label>

              <select
                id="paymentMethod"
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
              >
                <option value="Cash on Delivery">
                  Cash on Delivery
                </option>

                <option value="Online Payment">
                  Online Payment
                </option>
              </select>

            </div>

            {/* ERROR */}

            {error && (
              <p className="checkout-error" role="alert">
                {error}
              </p>
            )}

            {/* PLACE ORDER */}

            <button
              type="submit"
              className="place-order-btn"
              disabled={loading || checkoutItems.length === 0}
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Checkout;
