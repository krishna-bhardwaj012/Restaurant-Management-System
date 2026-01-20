import React, { useEffect, useState } from "react";
import api from "../services/api";

function OrderManagement() {
  const [tables, setTables] = useState([]);
  const [menu, setMenu] = useState([]);
  const [tableId, setTableId] = useState("");
  const [orderItems, setOrderItems] = useState([]);
  const [loading, setLoading] = useState(false);

  /* =====================
     LOAD TABLES & MENU
  ===================== */
  const loadData = async () => {
    try {
      const [tablesRes, menuRes] = await Promise.all([
        api.get("/tables"),
        api.get("/menu")
      ]);
      setTables(tablesRes.data);
      setMenu(menuRes.data);
    } catch (err) {
      alert("Failed to load data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* =====================
     SELECTED TABLE
  ===================== */
  const selectedTable = tables.find(
    (t) => String(t.id) === String(tableId)
  );

  /* =====================
     ADD ITEM (NO STATUS CHECK)
  ===================== */
  const addItem = (menuItem) => {
    if (!selectedTable) {
      alert("Select table first");
      return;
    }

    setOrderItems((prev) => {
      const existing = prev.find(
        (i) => i.menu_item_id === menuItem.id
      );

      if (existing) {
        return prev.map((i) =>
          i.menu_item_id === menuItem.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }

      return [
        ...prev,
        {
          menu_item_id: menuItem.id,
          name: menuItem.name,
          price: menuItem.price,
          quantity: 1
        }
      ];
    });
  };

  /* =====================
     UPDATE QUANTITY
  ===================== */
  const updateQty = (id, delta) => {
    setOrderItems((prev) =>
      prev
        .map((i) =>
          i.menu_item_id === id
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  /* =====================
     PLACE ORDER
     (BACKEND DECIDES)
  ===================== */
  const placeOrder = async () => {
    if (!selectedTable) {
      alert("Select table first");
      return;
    }

    if (orderItems.length === 0) {
      alert("Add items to order");
      return;
    }

    setLoading(true);

    try {
      await api.post("/orders", {
        table_id: selectedTable.id,
        items: orderItems.map((i) => ({
          menu_item_id: i.menu_item_id,
          quantity: i.quantity
        }))
      });

      alert("Order placed successfully");

      setOrderItems([]);
      setTableId("");
      loadData();
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  /* =====================
     REQUEST BILL
  ===================== */
  const requestBill = async () => {
    if (!selectedTable) {
      alert("Select table first");
      return;
    }

    try {
      const res = await api.get("/orders/my");

      const order = res.data.find(
        (o) =>
          o.table_number === selectedTable.table_number &&
          o.status === "CREATED"
      );

      if (!order) {
        alert("No active order found for this table");
        return;
      }

      await api.post(`/orders/${order.id}/request-bill`);
      alert("Bill requested successfully");
      loadData();
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to request bill");
    }
  };

  /* =====================
     TOTAL
  ===================== */
  const total = orderItems.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );

  return (
    <div className="card">
      <h3>Place Order</h3>

      {/* TABLE SELECTION */}
      <select
        value={tableId}
        onChange={(e) => {
          setTableId(e.target.value);
          setOrderItems([]);
        }}
      >
        <option value="">Select Table</option>
        {tables.map((t) => (
          <option key={t.id} value={t.id}>
            Table {t.table_number} — {t.status}
          </option>
        ))}
      </select>

      {/* MENU */}
      <div style={{ marginTop: "15px" }}>
        <h4>Menu</h4>
        {menu.map((m) => (
          <div key={m.id} style={{ marginBottom: "6px" }}>
            {m.name} (₹{m.price})
            <button
              style={{ marginLeft: "10px" }}
              onClick={() => addItem(m)}
            >
              Add
            </button>
          </div>
        ))}
      </div>

      {/* CURRENT ORDER */}
      {orderItems.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <h4>Current Order</h4>

          {orderItems.map((i) => (
            <div key={i.menu_item_id}>
              {i.name} × {i.quantity}
              <button onClick={() => updateQty(i.menu_item_id, 1)}>+</button>
              <button onClick={() => updateQty(i.menu_item_id, -1)}>-</button>
            </div>
          ))}

          <p><b>Total: ₹{total}</b></p>
        </div>
      )}

      <button
        style={{ marginTop: "15px" }}
        disabled={loading}
        onClick={placeOrder}
      >
        {loading ? "Placing..." : "Submit Order"}
      </button>

      <button
        style={{ marginTop: "10px" }}
        onClick={requestBill}
      >
        Request Bill
      </button>
    </div>
  );
}

export default OrderManagement;
