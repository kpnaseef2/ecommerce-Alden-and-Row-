import { configureStore } from "@reduxjs/toolkit";

import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

// Existing User reducers
import authReducer from "./slices/authSlice";
import productReducer from "./slices/productSlice";
import cartReducer from "./slices/cartSlice";
import orderReducer from "./slices/orderSlice";
import wishlistReducer from "./slices/wishlistSlice";

// Admin reducers

import adminAuthReducer from "./adminSlices/adminAuthSlice";
import userReducer from "./adminSlices/userSlice";
import adminProductReducer from "./adminSlices/adminProductSlice";
import adminOrderReducer from "./adminSlices/adminOrderSlice";
import categoriesReducer from "./adminSlices/categorySlice";
// Custom localStorage
const storage = {
  getItem: (key) => Promise.resolve(localStorage.getItem(key)),

  setItem: (key, value) => {
    localStorage.setItem(key, value);
    return Promise.resolve();
  },

  removeItem: (key) => {
    localStorage.removeItem(key);
    return Promise.resolve();
  },
};

// User authentication persistence
const authPersistConfig = {
  key: "auth",
  storage,
  whitelist: ["user"],
};

// Admin authentication persistence
const adminAuthPersistConfig = {
  key: "adminAuth",
  storage,
  whitelist: ["admin"],
};

// Cart persistence
const cartPersistConfig = {
  key: "cartByUser",
  storage,
};

// Wishlist persistence
const wishlistPersistConfig = {
  key: "wishlistByUser",
  storage,
};

// Persist reducers
const persistedAuthReducer = persistReducer(
  authPersistConfig,
  authReducer
);

const persistedAdminAuthReducer = persistReducer(
  adminAuthPersistConfig,
  adminAuthReducer
);

const persistedCartReducer = persistReducer(
  cartPersistConfig,
  cartReducer
);

const persistedWishlistReducer = persistReducer(
  wishlistPersistConfig,
  wishlistReducer
);

// Redux store
const store = configureStore({
  reducer: {
    // User side
    auth: persistedAuthReducer,
    products: productReducer,
    cart: persistedCartReducer,
    order: orderReducer,
    wishlist: persistedWishlistReducer,

    // Admin side
    adminAuth: persistedAdminAuthReducer,
    users: userReducer,
    adminProducts: adminProductReducer,
    adminOrders: adminOrderReducer,
    categories: categoriesReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER,
        ],
      },
    }),
});

// Persistor
export const persistor = persistStore(store);

export default store;