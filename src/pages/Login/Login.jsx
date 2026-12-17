import { useState } from "react";
import { useDispatch } from "react-redux";
import {
  Link,
  useNavigate,
  useLocation
} from "react-router-dom";

import axios from "axios";
import { Eye, EyeOff } from "lucide-react";

import { login } from "../../redux/slices/authSlice";

import "./Login.css";

const USERS_URL = "http://localhost:3000/users";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogin(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { data: users } = await axios.get(USERS_URL, {
        params: {
          email: email.trim().toLowerCase()
        },
      });

      const user = users.find(
        (item) => item.password === password
      );

      if (!user) {
        setError("Incorrect email or password.");
        return;
      }

      // Check whether the user is blocked
      if (user.isBlocked === true) {
        setError(
          "Your account has been blocked. Please contact the administrator."
        );
        return;
      }

      // Login only if the user is not blocked
      dispatch(
        login({
          id: user.id,
          name: user.name ?? user.fullName,
          email: user.email,
        })
      );

      // Redirect to the originally requested page
      const redirectPath =
        location.state?.from?.pathname || "/";

      navigate(redirectPath, { replace: true });

    } catch {
      setError(
        "Could not log in. Check that JSON Server is running."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleLogin}>
        <h1>Login</h1>

        <label htmlFor="login-email">Email</label>

        <input
          id="login-email"
          type="email"
          autoComplete="username"
          placeholder="enter a name"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="login-password">Password</label>

        <div className="password-wrapper">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="enter a password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <Link to="/register">Create an account</Link>
      </form>
    </div>
  );
}

export default Login;