import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BarChart3, Eye, EyeOff } from "lucide-react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username: email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Successfully authenticated against MongoDB
        localStorage.setItem("user", JSON.stringify(data));
        navigate("/dashboard");
      } else {
        // Invalid credentials returned from backend (401)
        alert(data.error || "Invalid username or password");
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Unable to connect to the backend server. Make sure Spring Boot is running on port 8080.");
    }
  };

  return (
    <div className="auth-page">

      {/* Left Section */}
      <div className="auth-left">

        <BarChart3 className="auth-logo-icon" size={60} />

        <h1>
          AI Stock
          <br />
          Decision System
        </h1>

        <p>
          AI-powered insights to make smarter
          investment decisions with confidence.
        </p>

        <div className="stock-illustration">
          📈
        </div>

      </div>

      {/* Right Section */}
      <div className="auth-right">

        <div className="login-card">

          <h2>Welcome Back!</h2>

          <p className="login-subtitle">
            Sign in to continue
          </p>

          <form onSubmit={handleLogin}>

            {/* Email / Username */}
            <div className="form-group">

              <label>Email or Username</label>

              <input
                type="text"
                placeholder="Enter your email or username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

            </div>

            {/* Password */}
            <div className="form-group">

              <label>Password</label>

              <div className="password-input">

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

            </div>

            {/* Remember */}
            <div className="login-options">
              <a href="#forgot">
                Forgot Password?
              </a>

            </div>

            {/* Login */}
            <button
              type="submit"
              className="login-button"
            >
              Login
            </button>

          </form>

          <p className="signup-text">
            Don't have an account?{" "}
            <Link to="/register">
              Sign Up
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;