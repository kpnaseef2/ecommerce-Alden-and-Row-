
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

function AdminGuestRoute() {

  const admin = useSelector(
    (state) => state.adminAuth.admin
  );

  if (admin) {
    return (
      <Navigate
        to="/admin/dashboard"
        replace
      />
    );
  }

  return <Outlet />;
}

export default AdminGuestRoute;
