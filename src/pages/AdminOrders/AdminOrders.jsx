
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchAdminOrders,
  updateAdminOrderStatus,
} from "../../redux/adminSlices/adminOrderSlice";

import OrderDetails from "./OrderDetails";

import "./AdminOrders.css";

function AdminOrders() {
  const dispatch = useDispatch();

  const {
    orders = [],
    loading,
    updating,
    error,
  } = useSelector((state) => state.adminOrders);

  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    dispatch(fetchAdminOrders());
  }, [dispatch]);

  // Order status summary
  const getOrderCount = (status) => {
    return orders.filter(
      (order) =>
        (order.status || "Pending").toLowerCase() ===
        status.toLowerCase()
    ).length;
  };

  const orderStats = [
    {
      title: "Total Orders",
      count: orders.length,
      icon: "▤",
      color: "purple",
    },
    {
      title: "Pending Orders",
      count: getOrderCount("Pending"),
      icon: "◷",
      color: "orange",
    },
    {
      title: "Processing Orders",
      count: getOrderCount("Processing"),
      icon: "⚙",
      color: "violet",
    },
    {
      title: "Shipped Orders",
      count: getOrderCount("Shipped"),
      icon: "➤",
      color: "blue",
    },
    {
      title: "Delivered Orders",
      count: getOrderCount("Delivered"),
      icon: "✓",
      color: "green",
    },
    {
      title: "Cancelled Orders",
      count: getOrderCount("Cancelled"),
      icon: "✕",
      color: "red",
    },
  ];

  // Update order status
  const handleStatusChange = async (id, status) => {
    try {
      await dispatch(
        updateAdminOrderStatus({ id, status })
      ).unwrap();

      setSelectedOrder((prev) =>
        prev && prev.id === id
          ? { ...prev, status }
          : prev
      );
    } catch (error) {
      alert(error || "Failed to update order status");
    }
  };

  // Search orders
  const filteredOrders = orders.filter((order) => {
    const orderId = String(order.id || "").toLowerCase();

    const customer = (
      order.fullName ||
      order.name ||
      order.user?.name ||
      ""
    ).toLowerCase();

    const email = (
      order.email ||
      order.user?.email ||
      ""
    ).toLowerCase();

    const searchValue = search.toLowerCase();

    return (
      orderId.includes(searchValue) ||
      customer.includes(searchValue) ||
      email.includes(searchValue)
    );
  });

  if (loading) {
    return (
      <div className="orders-message">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="admin-orders-page">

      {/* Page Heading */}
      <div className="orders-heading">
        <div>
          <h2>Orders Management</h2>
          <p>Manage and track customer orders</p>
        </div>

        <div className="orders-total">
          Total Orders: {orders.length}
        </div>
      </div>

      {/* Order Statistics */}
      <div className="order-stats-grid">
        {orderStats.map((item) => (
          <div
            className={`order-stat-card ${item.color}`}
            key={item.title}
          >
            <div className="order-stat-icon">
              {item.icon}
            </div>

            <p>{item.title}</p>

            <h2>{item.count}</h2>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="orders-toolbar">
        <input
          type="text"
          className="orders-search"
          placeholder="Search by order ID, customer or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && (
        <p className="orders-error">{error}</p>
      )}

      {/* Orders Table */}
      <div className="orders-table-wrapper">
        <table className="admin-orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Payment</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>

                  <td>
                    <strong>
                      {order.fullName ||
                        order.name ||
                        order.user?.name ||
                        "Customer"}
                    </strong>
                  </td>

                  <td>
                    {order.createdAt
                      ? new Date(
                          order.createdAt
                        ).toLocaleDateString()
                      : "N/A"}
                  </td>

                  <td>
                    {order.paymentMethod || "N/A"}
                  </td>

                  <td>
                    ₹
                    {Number(
                      order.totalAmount ?? order.total ?? 0
                    ).toLocaleString("en-IN")}
                  </td>

                  <td>
                    <span
                      className={`order-status ${
                        (order.status || "Pending").toLowerCase()
                      }`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </td>

                  <td>
                    <select
                      value={order.status || "Pending"}
                      onChange={(e) =>
                        handleStatusChange(
                          order.id,
                          e.target.value
                        )
                      }
                      disabled={updating}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>

                  <td>
                    <button
                      className="view-order-btn"
                      onClick={() => setSelectedOrder(order)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="orders-empty">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Order Details Popup */}
      {selectedOrder && (
        <OrderDetails
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}

    </div>
  );
}

export default AdminOrders;
