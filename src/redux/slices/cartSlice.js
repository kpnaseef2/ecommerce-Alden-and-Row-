
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = "http://localhost:3000/carts";

const initialState = {
  items: {},
  cartIds: {},
  loading: false,
  updating: false,
  error: null,
};

// Get existing cart or create a new cart
const getUserCart = async (userId) => {
  const response = await axios.get(API_URL, {
    params: { userId: String(userId) },
  });

  if (response.data.length > 0) {
    return response.data[0];
  }

  const newCart = await axios.post(API_URL, {
    userId: String(userId),
    items: [],
  });

  return newCart.data;
};

// Save cart changes to JSON Server
const saveCart = async (cart, items) => {
  const response = await axios.put(`${API_URL}/${cart.id}`, {
    userId: String(cart.userId),
    items,
  });

  return response.data;
};

// 1. Fetch user cart
export const fetchUserCart = createAsyncThunk(
  "cart/fetchUserCart",
  async (userId) => {
    const cart = await getUserCart(userId);

    return {
      userId: String(userId),
      cartId: cart.id,
      items: cart.items || [],
    };
  }
);

// 2. Add product to cart
export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async ({ userId, product }) => {
    const cart = await getUserCart(userId);
    const items = [...(cart.items || [])];

    const existingItem = items.find(
      (item) =>
        String(item.id) === String(product.id) &&
        item.size === product.size
    );

    const quantity = Math.max(
      1,
      Number(product.quantity) || 1
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      items.push({
        ...product,
        quantity,
      });
    }

    await saveCart(cart, items);

    return {
      userId: String(userId),
      cartId: cart.id,
      items,
    };
  }
);

// 3. Increase quantity
export const increaseQuantity = createAsyncThunk(
  "cart/increaseQuantity",
  async ({ userId, id, size }) => {
    const cart = await getUserCart(userId);
    const items = [...(cart.items || [])];

    const item = items.find(
      (item) =>
        String(item.id) === String(id) &&
        item.size === size
    );

    if (item) {
      item.quantity += 1;
    }

    await saveCart(cart, items);

    return {
      userId: String(userId),
      cartId: cart.id,
      items,
    };
  }
);

// 4. Decrease quantity
export const decreaseQuantity = createAsyncThunk(
  "cart/decreaseQuantity",
  async ({ userId, id, size }) => {
    const cart = await getUserCart(userId);
    const items = [...(cart.items || [])];

    const item = items.find(
      (item) =>
        String(item.id) === String(id) &&
        item.size === size
    );

    if (item && item.quantity > 1) {
      item.quantity -= 1;
    }

    await saveCart(cart, items);

    return {
      userId: String(userId),
      cartId: cart.id,
      items,
    };
  }
);

// 5. Remove product
export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async ({ userId, id, size }) => {
    const cart = await getUserCart(userId);

    const items = (cart.items || []).filter(
      (item) =>
        String(item.id) !== String(id) ||
        item.size !== size
    );

    await saveCart(cart, items);

    return {
      userId: String(userId),
      cartId: cart.id,
      items,
    };
  }
);

// 6. Clear cart
export const clearCart = createAsyncThunk(
  "cart/clearCart",
  async (userId) => {
    const cart = await getUserCart(userId);
    const items = [];

    await saveCart(cart, items);

    return {
      userId: String(userId),
      cartId: cart.id,
      items,
    };
  }
);

// Redux Slice
const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {},

  extraReducers: (builder) => {
    builder

      // Fetch cart loading
      .addCase(fetchUserCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // Other cart operations loading
      .addMatcher(
        (action) =>
          action.type.startsWith("cart/") &&
          action.type.endsWith("/pending") &&
          action.type !== fetchUserCart.pending.type,
        (state) => {
          state.updating = true;
          state.error = null;
        }
      )

      // Successful cart operations
      .addMatcher(
        (action) =>
          action.type.startsWith("cart/") &&
          action.type.endsWith("/fulfilled"),
        (state, action) => {
          const { userId, cartId, items } = action.payload;

          state.items[userId] = items;
          state.cartIds[userId] = cartId;

          state.loading = false;
          state.updating = false;
          state.error = null;
        }
      )

      // Failed cart operations
      .addMatcher(
        (action) =>
          action.type.startsWith("cart/") &&
          action.type.endsWith("/rejected"),
        (state, action) => {
          state.loading = false;
          state.updating = false;
          state.error =
            action.error.message || "Cart operation failed";
        }
      );
  },
});

export default cartSlice.reducer;
