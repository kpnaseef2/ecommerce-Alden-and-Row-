import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  fetchOrdersAPI,
  updateOrderStatusAPI,
} from "../../services/orderService";

// Fetch orders
export const fetchAdminOrders = createAsyncThunk(
  "adminOrders/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchOrdersAPI();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Update order status
export const updateAdminOrderStatus = createAsyncThunk(
  "adminOrders/updateStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      return await updateOrderStatusAPI(id, status);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const adminOrderSlice = createSlice({
  name: "adminOrders",

  initialState: {
    orders: [],
    loading: false,
    updating: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(updateAdminOrderStatus.pending, (state) => {
        state.updating = true;
        state.error = null;
      })
      .addCase(updateAdminOrderStatus.fulfilled, (state, action) => {
        state.updating = false;

        const index = state.orders.findIndex(
          (order) => order.id === action.payload.id
        );

        if (index !== -1) {
          state.orders[index] = action.payload;
        }
      })
      .addCase(updateAdminOrderStatus.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload;
      });
  },
});

export default adminOrderSlice.reducer;