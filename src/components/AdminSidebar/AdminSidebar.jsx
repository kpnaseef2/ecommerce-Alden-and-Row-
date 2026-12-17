import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { adminLogout } from "../../redux/adminSlices/adminAuthSlice";

import "./AdminSidebar.css";

function AdminSidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: "📊",
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: "👕",
    },
    {
      name: "Users",
      path: "/admin/users",
      icon: "👥",
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: "📦",
    },
  ];

  const handleLogout = () => {
    dispatch(adminLogout());
    navigate("/admin/login", { replace: true });
  };

  return (
    <aside className="admin-sidebar">

      {/* Logo */}
      <div className="sidebar-logo">
        <h2>Alden & Row</h2>
        <span>ADMIN PANEL</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-menu">

        <p className="sidebar-heading">MENU</p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path} 
            to={item.path}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}

      </nav>

      {/* Logout */}
      <div className="sidebar-bottom">

        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>

      </div>

    </aside>
  );
}

export default AdminSidebar;