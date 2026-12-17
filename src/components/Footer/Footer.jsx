import { Link, useLocation } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const location = useLocation();

  if (location.pathname === "/login" || location.pathname === "/register") {
    return null;
  }

  return (
    <footer className="footer">

      <div className="footer-content">

        <div>
          <h2>AURÉLIA</h2>
          <p>Everyday style. Timeless elegance.</p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/products">Shop</Link>
          <Link to="/orders">Orders</Link>
        </div>

        <div className="footer-links">
          <h3>My Account</h3>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>

      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} AURÉLIA. All rights reserved.
      </div>

    </footer>
  );
}

export default Footer;