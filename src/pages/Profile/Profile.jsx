
import { useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import "./Profile.css"
function Profile() {
  const user = useSelector((state) => state.auth.user);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChangePassword = async (e) => {
    e.preventDefault();

    try {
      // Check current password
      const response = await axios.get(
        `http://localhost:3000/users/${user.id}`
      );

      const existingUser = response.data;

      if (existingUser.password !== currentPassword) {
        alert("Current password is incorrect");
        return;
      }

      // Check new password
      if (newPassword.length < 6) {
        alert("Password must be at least 6 characters");
        return;
      }

      // Check confirm password
      if (newPassword !== confirmPassword) {
        alert("New passwords do not match");
        return;
      }

      // Update password
      await axios.patch(
        `http://localhost:3000/users/${user.id}`,
        {
          password: newPassword,
        }
      );

      alert("Password updated successfully!");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

    } catch (error) {
      console.log(error);
      alert("Something went wrong");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold mb-5">
        Change Password
      </h2>

      <form onSubmit={handleChangePassword}>

        <input
          type="password"
          placeholder="Current Password"
          value={currentPassword}
          onChange={(e) =>
            setCurrentPassword(e.target.value)
          }
          className="w-full border p-3 mb-4 rounded"
          required
        />

        <input
          type="password"
          placeholder="New Password"
          value={newPassword}
          onChange={(e) =>
            setNewPassword(e.target.value)
          }
          className="w-full border p-3 mb-4 rounded"
          required
        />

        <input
          type="password"
          placeholder="Confirm New Password"
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(e.target.value)
          }
          className="w-full border p-3 mb-4 rounded"
          required
        />

        <button
          type="submit"
          className="w-full bg-purple-700 text-white p-3 rounded"
        >
          Update Password
        </button>

      </form>
    </div>
  );
}

export default Profile;
