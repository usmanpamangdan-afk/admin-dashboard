import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import api from "../api";
import "./AdminLogin.css";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/login/", {
        email,
        password,
      });

      const access = response.data.access;
      const refresh = response.data.refresh;

      sessionStorage.setItem("admin_access", access);
      sessionStorage.setItem("admin_refresh", refresh);

      navigate("/dashboard");
    } catch (error) {
      console.error("Admin login error:", error);

      if (error.response?.status === 401) {
        setError("Invalid email or password.");
      } else if (error.response?.status === 403) {
        setError("You are not authorized to access the admin panel.");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">

      <div className="admin-login-container">

        {/* Logo */}

        <div className="admin-login-brand">
          <div className="admin-login-brand-icon">
            <ShieldCheck size={24} />
          </div>

          <span>ADMIN PANEL</span>
        </div>


        {/* Login Content */}

        <div className="admin-login-content">

          <div className="admin-login-heading">

            <span className="admin-login-eyebrow">
              WELCOME BACK
            </span>

            <h1>
              Sign in to your account
            </h1>

            <p>
              Enter your credentials to access the admin dashboard.
            </p>

          </div>


          {/* Login Form */}

          <form
            className="admin-login-form"
            onSubmit={handleLogin}
          >

            {/* Email */}

            <div className="admin-login-field">

              <label htmlFor="admin-email">
                Email address
              </label>

              <div className="admin-login-input-wrapper">

                <div className="admin-login-input-icon">
                  <Mail size={19} />
                </div>

                <input
                  id="admin-email"
                  type="email"
                  placeholder="Enter admin email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                />

              </div>

            </div>


            {/* Password */}

            <div className="admin-login-field">

              <label htmlFor="admin-password">
                Password
              </label>

              <div className="admin-login-input-wrapper">

                <div className="admin-login-input-icon">
                  <Lock size={19} />
                </div>

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                />

                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>


            {/* Error */}

            {error && (
              <div className="admin-login-error">
                {error}
              </div>
            )}


            {/* Submit */}

            <button
              type="submit"
              className="admin-login-submit"
              disabled={loading}
            >

              {loading ? (
                <span className="admin-login-loading">
                  <span className="admin-login-spinner"></span>
                  Signing in...
                </span>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight size={19} />
                </>
              )}

            </button>

          </form>


          {/* Footer */}

          <div className="admin-login-secure">

            <span>
              Secure administrator access
            </span>

            <span className="admin-login-secure-dot"></span>

          </div>

        </div>

      </div>

    </div>
  );
}