
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import "./Register.css";

const USERS_URL = "http://localhost:3000/users";

function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  async function handleRegister(event) {
    event.preventDefault();
    setError("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);

    try {
      const { data: users } = await axios.get(USERS_URL, {
        params: { email: cleanEmail },
      });

      if (users.length > 0) {
        setError("This email is already registered.");
        return;
      }

      await axios.post(USERS_URL, {
        fullName: cleanName,
        email: cleanEmail,
        password,
      });

      navigate("/login", { replace: true });

    } catch {
      setError("Could not register. Check that JSON Server is running.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="register-page">
      <form className="register-form" onSubmit={handleRegister}>

        <h1>Create Account</h1>
        <p>Local demo — use a fake email and password.</p>

        {/* Full Name */}
        <label htmlFor="register-name">Full Name</label>
        <input
          id="register-name"
          type="text"
          placeholder="Enter your full name"
          autoComplete="name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
        />

        {/* Email */}
        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        {/* Password */}
        <label htmlFor="register-password">Password</label>

        <div className="password-wrapper">
          <input
            id="register-password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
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

        {/* Confirm Password */}
        <label htmlFor="confirm-password">Confirm Password</label>

        <div className="password-wrapper">
          <input
            id="confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm your password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            aria-label={
              showConfirmPassword
                ? "Hide confirm password"
                : "Show confirm password"
            }
          >
            {showConfirmPassword ? (
              <EyeOff size={20} />
            ) : (
              <Eye size={20} />
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <p className="register-error" role="alert">
            {error}
          </p>
        )}

        {/* Register Button */}
        <button type="submit" disabled={saving}>
          {saving ? "Registering..." : "Register"}
        </button>

        <Link to="/login">
          Already have an account? Login
        </Link>

      </form>
    </div>
  );
}

export default Register;
