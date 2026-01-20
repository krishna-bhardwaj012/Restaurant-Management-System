import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import "../App.css";

const Login = () => {
  const [selectedRole, setSelectedRole] = useState("");
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  const roles = [
    { value: "Manager", label: "👨‍💼 Manager", color: "#667eea" },
    { value: "Waiter", label: "🍽️ Waiter", color: "#f093fb" },
    { value: "Cashier", label: "💰 Cashier", color: "#4facfe" }
  ];

  /**
   * Role selection (UI only)
   * Backend decides real role
   */
  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setShowLoginForm(true);
    setError("");
    setEmail("");
    setPassword("");
  };

  /**
   * REAL LOGIN (backend based)
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await login(email, password);

      if (!result.success) {
        setError(result.error || "Invalid credentials");
      }
      // ✅ No navigation needed
      // App.js will render Dashboard automatically
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToRoles = () => {
    setShowLoginForm(false);
    setSelectedRole("");
    setEmail("");
    setPassword("");
    setError("");
  };

  const selectedRoleData = roles.find(r => r.value === selectedRole);

  return (
    <div className="login-page">
      {/* Animated Background */}
      <div className="animated-background">
        <div className="bubble bubble-1"></div>
        <div className="bubble bubble-2"></div>
        <div className="bubble bubble-3"></div>
        <div className="bubble bubble-4"></div>
        <div className="bubble bubble-5"></div>
      </div>

      <div className="login-container-modern">
        <div className="login-box-modern">

          {!showLoginForm ? (
            <>
              {/* ROLE SELECTION */}
              <div className="login-header-modern">
                <div className="logo-icon">🍽️</div>
                <h1>Restaurant Management</h1>
                <p>Select your role to continue</p>
              </div>

              <div className="role-selection">
                {roles.map((role) => (
                  <div
                    key={role.value}
                    className="role-card"
                    style={{ "--role-color": role.color }}
                    onClick={() => handleRoleSelect(role.value)}
                  >
                    <div className="role-icon">
                      {role.label.split(" ")[0]}
                    </div>
                    <div className="role-name">{role.value}</div>
                    <div className="role-arrow">→</div>
                  </div>
                ))}
              </div>

              <div className="login-footer-info">
                <p>🔐 Secure login powered by backend authentication</p>
              </div>
            </>
          ) : (
            <>
              {/* LOGIN FORM */}
              <div className="login-header-modern">
                <button className="back-button" onClick={handleBackToRoles}>
                  ← Back
                </button>
                <div className="logo-icon">
                  {selectedRoleData?.label.split(" ")[0]}
                </div>
                <h1>Welcome</h1>
                <p>Login to continue</p>
              </div>

              {error && (
                <div className="error-message-modern">
                  <span>⚠️</span> {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="login-form-modern">
                <div className="form-group-modern">
                  <label>📧 Email Address</label>
                  <input
                    type="email"
                    className="input-modern"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="form-group-modern">
                  <label>🔒 Password</label>
                  <input
                    type="password"
                    className="input-modern"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn-login-modern"
                  disabled={loading}
                  style={{ "--role-color": selectedRoleData?.color }}
                >
                  {loading ? (
                    <>
                      <span className="spinner"></span> Logging in...
                    </>
                  ) : (
                    <>🚀 Login</>
                  )}
                </button>
              </form>
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default Login;
