
import { NavLink, useLocation } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  User,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";

import { logout } from "../../redux/slices/authSlice";

import SearchBar from "../../components/SearchBar/SearchBar";
import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const dispatch = useDispatch();
  const location = useLocation();

  const user = useSelector(
    (state) => state.auth.user
  );

  // Get only the current user's cart
  const cartItems = useSelector((state) => {
    if (!user?.id) return [];

    return state.cart.items[String(user.id)] || [];
  });

  // Get only the current user's wishlist
  const wishlistItems = useSelector((state) => {
    if (!user?.id) return [];

    return state.wishlist.items[String(user.id)] || [];
  });

  // Calculate cart count
  const cartCount = cartItems.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  // Calculate wishlist count
  const wishlistCount = wishlistItems.length;

  // Hide Navbar on Login and Register
  if (
    location.pathname === "/login" ||
    location.pathname === "/register"
  ) {
    return null;
  }

  function handleLogout() {
    dispatch(logout());
  }

  return (
    <nav className="navbar">
      {/* Brand */}
      <NavLink to="/" className="brand">
        Alden & Row
      </NavLink>

      {/* Navigation Links */}
      <div className="nav-links">
        <NavLink to="/">Home</NavLink>

        <NavLink to="/products">Shop</NavLink>

        {user && (
          <NavLink to="/orders">Orders</NavLink>
        )}
      </div>
      {/* <Link to="/profile">
        My Profile
      </Link> */}
      {/* Navbar Icons */}
      <div className="nav-icons">
        <SearchBar />


        {user ? (
          <>
            {/* Wishlist */}
            <NavLink
              to="/wishlist"
              className="nav-icon-link"
              aria-label="Wishlist"
            >
              <Heart size={21} />

              {wishlistCount > 0 && (
                <span className="nav-count">
                  {wishlistCount}
                </span>
              )}
            </NavLink>

            {/* Cart */}
            <NavLink
              to="/cart"
              className="nav-icon-link"
              aria-label="Cart"
            >
              <ShoppingBag size={21} />

              {cartCount > 0 && (
                <span className="nav-count">
                  {cartCount}
                </span>
              )}
            </NavLink>

            {/* User */}
            <span className="user-name">
              Hi, {user.name}
            </span>

            {/* Logout */}
            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <NavLink to="/login" aria-label="Login">
            <User size={21} />
          </NavLink>
        )}
      </div>

    </nav>
  );
}

export default Navbar;
