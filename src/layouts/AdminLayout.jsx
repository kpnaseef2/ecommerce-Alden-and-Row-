
import { Outlet } from "react-router-dom";

import AdminSidebar from "../components/AdminSidebar/AdminSidebar";
import AdminHeader from "../components/AdminHeader/AdminHeader";

import "./AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin-layout">

      <AdminSidebar />

      <div className="admin-main">

        <AdminHeader />

        <main className="admin-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;
