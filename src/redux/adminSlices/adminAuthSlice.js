import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { adminLoginAPI } from "../../services/adminService";

export const adminLogin = createAsyncThunk(
  "adminAuth/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const admin = await adminLoginAPI(email, password);

      return {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

const adminAuthSlice = createSlice({
  name: "adminAuth",

  initialState: {
    admin: null,
    loading: false,
    error: null,
  },

  reducers: {
    adminLogout: (state) => {
      state.admin = null;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(adminLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.admin = action.payload;
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { adminLogout } = adminAuthSlice.actions;

export default adminAuthSlice.reducer;