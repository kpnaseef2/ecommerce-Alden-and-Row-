
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const CATEGORIES_URL = "http://localhost:3000/categories";

// FETCH CATEGORIES
export const fetchCategories = createAsyncThunk(
  "categories/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(CATEGORIES_URL);
      return response.data;
    } catch (error) {
      console.error("Fetch Category Error:", error);

      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch categories"
      );
    }
  }
);

// ADD CATEGORY
export const addCategory = createAsyncThunk(
  "categories/addCategory",
  async (categoryName, { rejectWithValue }) => {
    try {
      // Get category name
      const cleanName = (
        typeof categoryName === "string"
          ? categoryName
          : categoryName?.name || ""
      ).trim();

      // Validate category name
      if (!cleanName) {
        return rejectWithValue("Category name is required");
      }

      // Check existing categories
      const existing = await axios.get(CATEGORIES_URL);

      const duplicate = existing.data.some(
        (category) =>
          category.name?.toLowerCase() === cleanName.toLowerCase()
      );

      if (duplicate) {
        return rejectWithValue("Category already exists");
      }

      // Add new category
      const response = await axios.post(CATEGORIES_URL, {
        name: cleanName,
        image: "",
      });

      return response.data;

    } catch (error) {
      console.error("Add Category Error:", error);
      console.error("Server Response:", error.response?.data);

      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Failed to add category"
      );
    }
  }
);

// CATEGORY SLICE
const categorySlice = createSlice({
  name: "categories",

  initialState: {
    items: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder

      // FETCH PENDING
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // FETCH SUCCESS
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })

      // FETCH ERROR
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ADD PENDING
      .addCase(addCategory.pending, (state) => {
        state.error = null;
      })

      // ADD SUCCESS
      .addCase(addCategory.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })

      // ADD ERROR
      .addCase(addCategory.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export default categorySlice.reducer;
