import axios from "axios";

const API_URL = "http://localhost:3000/admins";

export const adminLoginAPI = async (email, password) => {
  const response = await axios.get(API_URL, {
    params: {
      email,
      password,
    },
  });

  if (response.data.length === 0) {
    throw new Error("Invalid email or password");
  }

  return response.data[0];
};