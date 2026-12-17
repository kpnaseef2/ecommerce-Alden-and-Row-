
import { Routes, Route } from "react-router-dom";

import AdminLogin from "../pages/AdminLogin/AdminLogin";
import Dashboard from "../pages/Dashboard/Dashboard";
import AdminProducts from "../pages/AdminProducts/AdminProducts";
import AdminUsers from "../pages/AdminUsers/AdminUsers";
import AdminOrders from "../pages/AdminOrders/AdminOrders";

import AdminLayout from "../layouts/AdminLayout";

import AdminProtectedRoute from "./AdminProtectedRoute";
import AdminGuestRoute from "./AdminGuestRoute";

function AdminRoutes() {
  return (
    <Routes>

      {/* Admin Login - Guest Only */}
      <Route element={<AdminGuestRoute />}>
        <Route
          path="login"
          element={<AdminLogin />}
        />
      </Route>

      {/* Admin Protected Pages */}
      <Route element={<AdminProtectedRoute />}>

        <Route element={<AdminLayout />}>

          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          <Route
            path="products"
            element={<AdminProducts />}
          />

          <Route
            path="users"
            element={<AdminUsers />}
          />

          <Route
            path="orders"
            element={<AdminOrders />}
          />

        </Route>

      </Route>

    </Routes>
  );
}

export default AdminRoutes;
