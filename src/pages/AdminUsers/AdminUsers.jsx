import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchUsers,
  updateUserStatus,
  clearUserError,
} from "../../redux/adminSlices/userSlice";

import "./AdminUsers.css";

function AdminUsers() {
  const dispatch = useDispatch();

  const { users, loading, updating, error } = useSelector(
    (state) => state.users
  );

  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const handleStatusChange = (user) => {
    dispatch(
      updateUserStatus({
        id: user.id,
        isBlocked: !user.isBlocked,
      })
    );
  };

  const filteredUsers = users.filter((user) => {
    const name = (user.fullName || user.name || "").toLowerCase();
    const email = (user.email || "").toLowerCase();

    return (
      name.includes(search.toLowerCase()) ||
      email.includes(search.toLowerCase())
    );
  });

  if (loading) {
    return <div className="users-message">Loading users...</div>;
  }

  return (
    <div className="admin-users-page">
      <div className="users-heading">
        <div>
          <h2>Users Management</h2>
          <p>Manage your registered customers</p>
        </div>

        <div className="users-total">
          Total Users: {users.length}
        </div>
      </div>

      <input
        className="users-search"
        type="text"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {error && (
        <div className="users-error">
          {error}
          <button onClick={() => dispatch(clearUserError())}>×</button>
        </div>
      )}

      <div className="users-table-wrapper">
        <table className="admin-users-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user, index) => (
                <tr key={user.id}>
                  <td>{index + 1}</td>
                  <td>{user.fullName || user.name || "N/A"}</td>
                  <td>{user.email}</td>

                  <td>
                    <span
                      className={
                        user.isBlocked
                          ? "user-status blocked"
                          : "user-status active"
                      }
                    >
                      {user.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>

                  <td>
                    <button
                      className={
                        user.isBlocked
                          ? "unblock-user-btn"
                          : "block-user-btn"
                      }
                      onClick={() => handleStatusChange(user)}
                      disabled={updating}
                    >
                      {updating
                        ? "Updating..."
                        : user.isBlocked
                          ? "Unblock"
                          : "Block"}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="users-empty">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminUsers;