
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = "http://localhost:3000/wishlists";

const initialState = {
  items: {},
  loading: false,
  error: null,
};

// 1. Fetch user's wishlist
export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axios.get(API_URL, {
        params: { userId: String(userId) },
      });

      return {
        userId: String(userId),
        items: response.data[0]?.items || [],
      };
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to fetch wishlist"
      );
    }
  }
);

// 2. Add product to wishlist
export const addToWishlist = createAsyncThunk(
  "wishlist/addToWishlist",
  async ({ userId, product }, { rejectWithValue }) => {
    try {
      const response = await axios.get(API_URL, {
        params: { userId: String(userId) },
      });

      const wishlist = response.data[0];

      let items = wishlist?.items || [];

      const exists = items.some(
        (item) => String(item.id) === String(product.id)
      );

      if (!exists) {
        items = [...items, product];
      }

      if (wishlist) {
        await axios.put(`${API_URL}/${wishlist.id}`, {
          userId: String(userId),
          items,
        });
      } else {
        await axios.post(API_URL, {
          userId: String(userId),
          items,
        });
      }

      return { userId: String(userId), items };
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to add wishlist"
      );
    }
  }
);

// 3. Remove product from wishlist
export const removeFromWishlist = createAsyncThunk(
  "wishlist/removeFromWishlist",
  async ({ userId, productId }, { rejectWithValue }) => {
    try {
      const response = await axios.get(API_URL, {
        params: { userId: String(userId) },
      });

      const wishlist = response.data[0];

      if (!wishlist) {
        return { userId: String(userId), items: [] };
      }

      const items = wishlist.items.filter(
        (item) => String(item.id) !== String(productId)
      );

      await axios.put(`${API_URL}/${wishlist.id}`, {
        userId: String(userId),
        items,
      });

      return { userId: String(userId), items };
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to remove wishlist"
      );
    }
  }
);

// 4. Clear user's wishlist
export const clearWishlist = createAsyncThunk(
  "wishlist/clearWishlist",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axios.get(API_URL, {
        params: { userId: String(userId) },
      });

      const wishlist = response.data[0];

      if (wishlist) {
        await axios.put(`${API_URL}/${wishlist.id}`, {
          userId: String(userId),
          items: [],
        });
      }

      return { userId: String(userId), items: [] };
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to clear wishlist"
      );
    }
  }
);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,

  reducers: {},

  extraReducers: (builder) => {
    builder

      // Fetch
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;

        const { userId, items } = action.payload;
        state.items[userId] = items;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add
      .addCase(addToWishlist.fulfilled, (state, action) => {
        const { userId, items } = action.payload;
        state.items[userId] = items;
      })
      .addCase(addToWishlist.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Remove
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        const { userId, items } = action.payload;
        state.items[userId] = items;
      })
      .addCase(removeFromWishlist.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Clear
      .addCase(clearWishlist.fulfilled, (state, action) => {
        const { userId, items } = action.payload;
        state.items[userId] = items;
      })
      .addCase(clearWishlist.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export default wishlistSlice.reducer;
