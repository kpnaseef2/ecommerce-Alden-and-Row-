import axios from "axios";

const API_URL = "http://localhost:3000/users";

// Get all users
export const fetchUsersAPI = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

// Block or unblock user
export const updateUserStatusAPI = async (id, isBlocked) => {
  const response = await axios.patch(
    `${API_URL}/${encodeURIComponent(id)}`,
    { isBlocked }
  );

  return response.data;
};