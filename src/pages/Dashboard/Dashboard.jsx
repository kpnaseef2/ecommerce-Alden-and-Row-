import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { fetchAdminProducts } from "../../redux/adminSlices/adminProductSlice";
import { fetchUsers } from "../../redux/adminSlices/userSlice";
import { fetchAdminOrders } from "../../redux/adminSlices/adminOrderSlice";

import SalesAnalytics from "../../components/SalesAnalytics/SalesAnalytics";

import "./Dashboard.css";

function Dashboard() {
  const dispatch = useDispatch();

  const products = useSelector(
    (state) => state.adminProducts.products || []
  );

  const users = useSelector(
    (state) => state.users.users || []
  );

  const orders = useSelector(
    (state) => state.adminOrders.orders || []
  );

  useEffect(() => {
    dispatch(fetchAdminProducts());
    dispatch(fetchUsers());
    dispatch(fetchAdminOrders());
  }, [dispatch]);

  // Active products
  const activeProducts = products.filter(
    (product) => product.archived !== true
  );

  // Total revenue excluding cancelled orders
  const totalRevenue = orders.reduce((total, order) => {
    if (order.status?.toLowerCase() === "cancelled") {
      return total;
    }

    return total + Number(
      order.totalAmount || order.total || 0
    );
  }, 0);

  // Latest five orders
  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  return (
    <div className="admin-dashboard">

      {/* Dashboard Cards */}
      <div className="dashboard-stats">

        <Link
          to="/admin/products"
          className="dashboard-card"
        >
          <div className="dashboard-card-icon">📦</div>

          <div>
            <p>Total Products</p>
            <h2>{activeProducts.length}</h2>
          </div>
        </Link>

        <Link
          to="/admin/users"
          className="dashboard-card"
        >
          <div className="dashboard-card-icon">👥</div>

          <div>
            <p>Total Users</p>
            <h2>{users.length}</h2>
          </div>
        </Link>

        <Link
          to="/admin/orders"
          className="dashboard-card"
        >
          <div className="dashboard-card-icon">🛒</div>

          <div>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>
        </Link>

        <div className="dashboard-card">
          <div className="dashboard-card-icon">💰</div>

          <div>
            <p>Total Revenue</p>
            <h2>
              ₹{totalRevenue.toLocaleString("en-IN")}
            </h2>
          </div>
        </div>

      </div>

      {/* Premium Sales Analytics */}
      <SalesAnalytics orders={orders} />

      {/* Recent Orders */}
      <div className="dashboard-recent-orders">

        <div className="recent-orders-header">
          <div>
            <h2>Recent Orders</h2>
            <p>Latest transactions placed by customers</p>
          </div>

          <Link to="/admin/orders">
            View All Orders →
          </Link>
        </div>

        <div className="recent-orders-table-wrapper">

          <table className="dashboard-orders-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <tr key={order.id}>

                    <td>#{order.id}</td>

                    <td>
                      {order.fullName ||
                        order.name ||
                        order.user?.name ||
                        "Customer"}
                    </td>

                    <td>
                      {order.createdAt
                        ? new Date(
                            order.createdAt
                          ).toLocaleDateString("en-GB")
                        : "N/A"}
                    </td>

                    <td>
                      ₹{Number(
                        order.totalAmount || order.total || 0
                      ).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <span
                        className={`dashboard-order-status ${
                          (order.status || "pending").toLowerCase()
                        }`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="dashboard-no-orders"
                  >
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>

        </div>
      </div>

    </div>
  );
}

export default Dashboard;