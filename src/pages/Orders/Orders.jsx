
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";

import { fetchOrders } from "../../redux/slices/orderSlice";
import { fetchProducts } from "../../redux/slices/productSlice";

import "./Orders.css";

const API_URL = "http://localhost:3000";

// Statuses where cancellation is not allowed
const NON_CANCELLABLE_STATUSES = [
  "Shipped",
  "Delivered",
  "Cancelled",
];

function Orders() {
  const dispatch = useDispatch();

  const { orders = [], loading, error } = useSelector(
    (state) => state.order
  );

  const user = useSelector((state) => state.auth.user);

  const [cancellingItem, setCancellingItem] = useState(null);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchOrders());
    }
  }, [dispatch, user?.id]);

  // Show only logged-in user's orders
  const myOrders = orders.filter(
    (order) =>
      String(order.userId) === String(user?.id)
  );

  // Cancel individual product
  async function handleCancelProduct(order, item, index) {
    const cancelKey = `${order.id}-${index}`;

    // Prevent cancellation after shipping or delivery
    if (
      item.cancelled ||
      cancellingItem !== null ||
      NON_CANCELLABLE_STATUSES.includes(order.status)
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel ${
        item.name || item.title || "this product"
      }?`
    );

    if (!confirmed) return;

    setCancellingItem(cancelKey);
    setCancelError("");

    let stockChange = null;

    try {
      // Create updated order items
      const updatedItems = order.items.map((product, i) => {
        if (i === index) {
          return {
            ...product,
            cancelled: true,
            stockRestored: true,
          };
        }

        return product;
      });

      // Restore stock only if checkout deducted it
      if (order.stockAdjusted && !item.stockRestored) {
        const productId = String(item.id);

        const response = await axios.get(
          `${API_URL}/products/${encodeURIComponent(productId)}`
        );

        const oldStock = Number(response.data.stock ?? 0);
        const quantity = Number(item.quantity ?? 0);

        stockChange = {
          id: productId,
          oldStock,
          newStock: oldStock + quantity,
        };

        await axios.patch(
          `${API_URL}/products/${encodeURIComponent(productId)}`,
          {
            stock: stockChange.newStock,
          }
        );
      }

      // Calculate remaining order total
      const activeItems = updatedItems.filter(
        (product) => !product.cancelled
      );

      const newTotal = activeItems.reduce(
        (total, product) =>
          total +
          Number(product.price || 0) *
            Number(product.quantity || 0),
        0
      );

      // Update order status
      let newStatus = order.status || "Pending";

      if (activeItems.length === 0) {
        newStatus = "Cancelled";
      } else if (
        updatedItems.some((product) => product.cancelled)
      ) {
        newStatus = "Partially Cancelled";
      }

      // Update JSON Server order
      await axios.patch(
        `${API_URL}/orders/${encodeURIComponent(order.id)}`,
        {
          items: updatedItems,
          total: newTotal,
          status: newStatus,
          stockRestored: activeItems.length === 0,
        }
      );

      // Refresh Redux data
      dispatch(fetchOrders());
      dispatch(fetchProducts());

    } catch (err) {
      console.error("Cancel Product Error:", err);

      // Restore previous stock if order update fails
      if (stockChange) {
        try {
          await axios.patch(
            `${API_URL}/products/${encodeURIComponent(stockChange.id)}`,
            {
              stock: stockChange.oldStock,
            }
          );
        } catch (rollbackError) {
          console.error(
            "Stock rollback failed:",
            rollbackError
          );
        }
      }

      setCancelError(
        "Could not cancel the product. Please try again."
      );

    } finally {
      setCancellingItem(null);
    }
  }

  // Login check
  if (!user?.id) {
    return (
      <div className="orders-page">
        <h2>Please login to view your orders.</h2>
      </div>
    );
  }

  // Loading
  if (loading) {
    return <h2 className="loading">Loading Orders...</h2>;
  }

  return (
    <div className="orders-page">

      {/* PAGE HEADER */}
      <h1>My Orders</h1>

      <p className="orders-subtitle">
        View and track your orders
      </p>

      {/* ERRORS */}
      {error && (
        <p className="orders-error">{error}</p>
      )}

      {cancelError && (
        <p className="orders-error" role="alert">
          {cancelError}
        </p>
      )}

      {/* ORDERS LIST */}
      {myOrders.length === 0 ? (

        <div className="empty-orders">
          <h2>No Orders Found</h2>
          <p>You have no orders right now.</p>
        </div>

      ) : (

        <div className="orders-list">

          {myOrders.map((order) => (

            <div className="order-card" key={order.id}>

              {/* ORDER HEADER */}
              <div className="order-header">

                <div>
                  <h3>Order #{order.id}</h3>

                  <p>
                    Date:{" "}
                    {order.createdAt
                      ? new Date(
                          order.createdAt
                        ).toLocaleDateString("en-IN")
                      : "Date unavailable"}
                  </p>
                </div>

                <span className="order-status">
                  {order.status || "Pending"}
                </span>

              </div>

              {/* ORDER PRODUCTS */}
              <div className="order-products">

                {order.items?.map((item, index) => {

                  const cancelKey = `${order.id}-${index}`;

                  // Check whether cancellation is allowed
                  const canCancel =
                    !item.cancelled &&
                    !NON_CANCELLABLE_STATUSES.includes(
                      order.status
                    );

                  return (

                    <div
                      className={`order-product ${
                        item.cancelled
                          ? "cancelled-product"
                          : ""
                      }`}
                      key={`${item.id}-${item.size}-${index}`}
                    >

                      {/* PRODUCT IMAGE */}
                      <div className="order-product-image">
                        <img
                          src={
                            item.image ||
                            item.imageUrl ||
                            item.thumbnail ||
                            "/placeholder.png"
                          }
                          alt={item.name || item.title || "Product"}
                        />
                      </div>

                      {/* PRODUCT DETAILS */}
                      <div className="order-product-details">

                        <h4>
                          {item.name || item.title || "Product"}
                        </h4>

                        <p>Size: {item.size || "N/A"}</p>

                        <p>Color: {item.color || "N/A"}</p>

                        <p>Quantity: {item.quantity}</p>

                        {item.cancelled && (
                          <span className="product-cancelled-label">
                            Product Cancelled
                          </span>
                        )}

                      </div>

                      {/* PRICE AND CANCEL */}
                      <div className="order-product-actions">

                        <p className="order-product-price">
                          ₹
                          {Number(item.price).toLocaleString("en-IN")}
                        </p>

                        {canCancel && (

                          <button
                            type="button"
                            className="cancel-product-btn"
                            onClick={() =>
                              handleCancelProduct(
                                order,
                                item,
                                index
                              )
                            }
                            disabled={
                              cancellingItem !== null
                            }
                          >
                            {cancellingItem === cancelKey
                              ? "Cancelling..."
                              : "Cancel Product"}
                          </button>

                        )}

                      </div>

                    </div>

                  );
                })}

              </div>

              {/* ORDER FOOTER */}
              <div className="order-footer">

                <p>
                  Payment: {order.paymentMethod || "N/A"}
                </p>

                <h3>
                  Total: ₹
                  {Number(order.total).toLocaleString("en-IN")}
                </h3>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* CONTINUE SHOPPING */}
      <div className="continue-shopping-container">

        <Link
          to="/products"
          className="continue-shopping-btn"
        >
          ← CONTINUE SHOPPING
        </Link>

      </div>

    </div>
  );
}

export default Orders;
