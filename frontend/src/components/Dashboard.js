import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";

import TableManagement from "./TableManagement";
import MenuManagement from "./MenuManagement";
import OrderManagement from "./OrderManagement";
import BillingSystem from "./BillingSystem";

function Dashboard() {
  const { user, logout } = useAuth();

  if (!user) {
    return <h2 className="loading-text">Loading...</h2>;
  }

  // Normalize role
  const role = user.role.toUpperCase();

  /* ==============================
     ROLE BASED BACKGROUND EFFECT
  ============================== */
  useEffect(() => {
    document.body.classList.remove("manager", "waiter", "cashier");

    if (role === "MANAGER") document.body.classList.add("manager");
    if (role === "WAITER") document.body.classList.add("waiter");
    if (role === "CASHIER") document.body.classList.add("cashier");

    return () => {
      document.body.classList.remove("manager", "waiter", "cashier");
    };
  }, [role]);

  return (
    <div className="dashboard-container">
      {/* ===== HEADER ===== */}
      <div className="dashboard-header glass">
        <div>
          <h2>{role} Dashboard</h2>
          <p className="role-tag">
            Logged in as <b>{user.email}</b>
          </p>
        </div>

        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>

      {/* ===== DASHBOARD CONTENT ===== */}
      <div className="dashboard-content">
        {/* ===== MANAGER ===== */}
        {role === "MANAGER" && (
          <>
            <div className="dashboard-card glass">
              <h3>Table Management</h3>
              <TableManagement />
            </div>

            <div className="dashboard-card glass">
              <h3>Menu Management</h3>
              <MenuManagement />
            </div>
          </>
        )}

        {/* ===== WAITER ===== */}
        {role === "WAITER" && (
          <>
            <div className="dashboard-card glass">
              <h3>Tables Overview</h3>
              <TableManagement />
            </div>

            <div className="dashboard-card glass">
              <h3>Take Order</h3>
              <OrderManagement />
            </div>
          </>
        )}

        {/* ===== CASHIER ===== */}
        {role === "CASHIER" && (
          <div className="dashboard-card glass">
            <h3>Billing & Payments</h3>
            <BillingSystem />
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
