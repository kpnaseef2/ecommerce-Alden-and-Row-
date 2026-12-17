
import { useSelector } from "react-redux";
import "./AdminHeader.css";

function AdminHeader() {
  const admin = useSelector(
    (state) => state.adminAuth.admin
  );

  return (
    <header className="admin-header">
      <div className="admin-header-title">
        <h2>Admin Panel</h2>
        <p>Welcome back to Alden & Row </p>
      </div>

      <div className="admin-profile">
        <div className="admin-avatar">
          {admin?.name?.charAt(0).toUpperCase() || "A"}
        </div>

        <div className="admin-profile-info">
          <h4>{admin?.name || "Admin"}</h4>
          <span>Administrator</span>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
