import axios from "axios";

const API_URL = "http://localhost:3000/orders";

export const getOrders = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};

export const createOrder = async (orderData) => {
  const response = await axios.post(API_URL, orderData);
  return response.data;
};

export const deleteOrder = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};



// admin side 

// Get all orders
export const fetchOrdersAPI = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

// Update order status
export const updateOrderStatusAPI = async (id, status) => {
  const response = await axios.patch(
    `${API_URL}/${encodeURIComponent(id)}`,
    { status }
  );

  return response.data;
};