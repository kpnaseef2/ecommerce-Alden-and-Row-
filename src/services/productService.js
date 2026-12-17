import axiosInstance from "./api.js";

export async function getProducts() {
  const response = await axiosInstance.get("/products");
  return response.data;
}

import axios from "axios";

const API_URL = "http://localhost:3000/products";

// Get all products
export const fetchProductsAPI = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

// Add product
export const addProductAPI = async (product) => {
  const response = await axios.post(API_URL, product);
  return response.data;
};

// Update product
export const updateProductAPI = async (id, product) => {
  const response = await axios.patch(
    `${API_URL}/${encodeURIComponent(id)}`,
    product
  );
  return response.data;
};

// Delete product
export const deleteProductAPI = async (id) => {
  await axios.delete(`${API_URL}/${encodeURIComponent(id)}`);
  return id;
};