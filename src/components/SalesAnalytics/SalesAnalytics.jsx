import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import "./SalesAnalytics.css";

const COLORS = ["#754394", "#A77BC5", "#D8BCE8"];

function SalesAnalytics({ orders = [] }) {
  const getRevenue = (order) =>
    Number(order.totalAmount || order.total || 0);

  // Last six months revenue
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const revenue = orders
      .filter((order) => {
        if (!order.createdAt) return false;

        const orderDate = new Date(order.createdAt);

        return (
          orderDate.getMonth() === date.getMonth() &&
          orderDate.getFullYear() === date.getFullYear() &&
          order.status?.toLowerCase() !== "cancelled"
        );
      })
      .reduce((sum, order) => sum + getRevenue(order), 0);

    return {
      month: date.toLocaleString("en-US", { month: "short" }),
      revenue,
    };
  });

  // Monthly order count
  const monthlyOrders = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const count = orders.filter((order) => {
      if (!order.createdAt) return false;

      const orderDate = new Date(order.createdAt);

      return (
        orderDate.getMonth() === date.getMonth() &&
        orderDate.getFullYear() === date.getFullYear()
      );
    }).length;

    return {
      month: date.toLocaleString("en-US", { month: "short" }),
      orders: count,
    };
  });

  // Order status distribution
  const statusData = ["Pending", "Delivered", "Cancelled"].map(
    (status) => ({
      name: status,
      value: orders.filter(
        (order) =>
          (order.status || "Pending").toLowerCase() ===
          status.toLowerCase()
      ).length,
    })
  );

  const totalRevenue = orders.reduce((sum, order) => {
    if (order.status?.toLowerCase() === "cancelled") {
      return sum;
    }

    return sum + getRevenue(order);
  }, 0);

  const formatCurrency = (value) =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  return (
    <section className="sales-analytics">

      {/* Heading */}
      <div className="analytics-heading">
        <div>
          <h2>Sales Analytics</h2>
          <p>Monitor your store performance</p>
        </div>

        <div className="analytics-total">
          <span>Total Revenue</span>
          <h3>{formatCurrency(totalRevenue)}</h3>
        </div>
      </div>

      <div className="analytics-grid">

        {/* Revenue Area Graph */}
        <div className="analytics-card revenue-card">
          <div className="analytics-card-heading">
            <h3>Revenue Overview</h3>
            <p>Monthly revenue for the last six months</p>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient
                    id="revenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#754394"
                      stopOpacity={0.4}
                    />
                    <stop
                      offset="100%"
                      stopColor="#754394"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eee5f3"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `₹${value}`}
                />

                <Tooltip
                  formatter={(value) => [
                    formatCurrency(value),
                    "Revenue",
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#754394"
                  strokeWidth={3}
                  fill="url(#revenueGradient)"
                  animationDuration={1200}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Orders Bar Graph */}
        <div className="analytics-card">
          <h3>Monthly Orders</h3>
          <p className="analytics-description">
            Number of orders received each month
          </p>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyOrders}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eee5f3"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip />

                <Bar
                  dataKey="orders"
                  name="Orders"
                  fill="#754394"
                  radius={[8, 8, 0, 0]}
                  animationDuration={1200}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Donut Graph */}
        <div className="analytics-card status-card">
          <h3>Order Status</h3>
          <p className="analytics-description">
            Order distribution by status
          </p>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={5}
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </section>
  );
}

export default SalesAnalytics;