import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  fetchProductsAPI,
  addProductAPI,
  updateProductAPI,
  deleteProductAPI,
} from "../../services/productService";

// Fetch products
export const fetchAdminProducts = createAsyncThunk(
  "adminProducts/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchProductsAPI();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Add product
export const addAdminProduct = createAsyncThunk(
  "adminProducts/add",
  async (product, { rejectWithValue }) => {
    try {
      return await addProductAPI(product);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Update product
export const updateAdminProduct = createAsyncThunk(
  "adminProducts/update",
  async ({ id, product }, { rejectWithValue }) => {
    try {
      return await updateProductAPI(id, product);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Delete product
export const deleteAdminProduct = createAsyncThunk(
  "adminProducts/delete",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteProductAPI(id);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const adminProductSlice = createSlice({
  name: "adminProducts",

  initialState: {
    products: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(addAdminProduct.fulfilled, (state, action) => {
        state.products.push(action.payload);
      })
      .addCase(addAdminProduct.rejected, (state, action) => {
        state.error = action.payload;
      })

      .addCase(updateAdminProduct.fulfilled, (state, action) => {
        const index = state.products.findIndex(
          (item) => item.id === action.payload.id
        );

        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      .addCase(updateAdminProduct.rejected, (state, action) => {
        state.error = action.payload;
      })

      .addCase(deleteAdminProduct.fulfilled, (state, action) => {
        state.products = state.products.filter(
          (item) => item.id !== action.payload
        );
      })
      .addCase(deleteAdminProduct.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export default adminProductSlice.reducer;