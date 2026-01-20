import React, { createContext, useContext, useState } from "react";
import api from "../services/api";

/**
 * Create Auth Context
 */
export const AuthContext = createContext();

/**
 * Auth Provider
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");
    const role = localStorage.getItem("role");

    // ✅ token bhi required hai
    return token && email && role ? { token, email, role } : null;
  });

  /**
   * ✅ REAL LOGIN USING BACKEND
   */
  const login = async (email, password) => {
    try {
      const res = await api.post("/auth/login", {
        email,
        password
      });

      const { token, user } = res.data;

      // ✅ Store auth data
      localStorage.setItem("token", token);
      localStorage.setItem("email", user.email);
      localStorage.setItem("role", user.role);

      // ✅ token ko state me bhi rakho
      setUser({
        token,
        email: user.email,
        role: user.role
      });

      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.msg || "Login failed"
      };
    }
  };

  /**
   * LOGOUT
   */
  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom Hook
 */
export const useAuth = () => useContext(AuthContext);
