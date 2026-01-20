import React, { useEffect, useState } from "react";
import api from "../services/api";

function BillingSystem() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [bill, setBill] = useState(null);
  const [items, setItems] = useState([]); // ✅ NEW
  const [loading, setLoading] = useState(false);

  // ✅ Customer details
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");

  /* =====================
     LOAD BILL_REQUESTED / BILLED ORDERS
  ===================== */
  const loadOrders = async () => {
    try {
      const res = await api.get("/orders");

      const cashierOrders = res.data.filter(
        (o) => o.status === "BILLED" || o.status === "BILL_REQUESTED"
      );

      setOrders(cashierOrders);
    } catch {
      alert("Failed to load orders");
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  /* =====================
     LOAD BILL + ITEMS
  ===================== */
  const loadBillIfExists = async (orderId) => {
    try {
      const res = await api.get(`/bills/${orderId}`);

      // ✅ EXPECTING { bill, items }
      setBill(res.data.bill);
      setItems(res.data.items || []);

      setCustomerName(res.data.bill.customer_name || "");
      setCustomerMobile(res.data.bill.customer_mobile || "");
    } catch {
      setBill(null);
      setItems([]);
      setCustomerName("");
      setCustomerMobile("");
    }
  };

  /* =====================
     ORDER SELECT
  ===================== */
  const handleOrderSelect = async (order) => {
    setSelectedOrder(order);
    await loadBillIfExists(order.id);
  };

  /* =====================
     GENERATE BILL
  ===================== */
  const generateBill = async () => {
    if (!selectedOrder) return;

    setLoading(true);
    try {
      const res = await api.post(`/bills/${selectedOrder.id}`);

      setBill(res.data.bill);
      setItems(res.data.items || []);

      alert("Bill generated successfully");
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to generate bill");
    } finally {
      setLoading(false);
    }
  };

  /* =====================
     PAY BILL
  ===================== */
  const payBill = async () => {
    if (!customerName || !customerMobile) {
      alert("Please enter customer name and mobile number");
      return;
    }

    try {
      await api.post(`/bills/${selectedOrder.id}/pay`, {
        customer_name: customerName,
        customer_mobile: customerMobile
      });

      alert("Payment successful");

      setSelectedOrder(null);
      setBill(null);
      setItems([]);
      setCustomerName("");
      setCustomerMobile("");

      loadOrders();
    } catch (err) {
      alert(err.response?.data?.msg || "Payment failed");
    }
  };

  return (
    <div className="card">
      <h3>Billing System (Cashier)</h3>

      {/* ORDER SELECT */}
      <select
        value={selectedOrder?.id || ""}
        onChange={(e) => {
          const order = orders.find(
            (o) => String(o.id) === e.target.value
          );
          handleOrderSelect(order);
        }}
      >
        <option value="">Select Order</option>
        {orders.map((o) => (
          <option key={o.id} value={o.id}>
            Order #{o.id} — Table {o.table_number}
          </option>
        ))}
      </select>

      {/* BILL SECTION */}
      {selectedOrder && (
        <div style={{ marginTop: "20px" }}>
          {!bill ? (
            <>
              <p><b>Bill not generated</b></p>
              <button onClick={generateBill} disabled={loading}>
                {loading ? "Generating..." : "Generate Bill"}
              </button>
            </>
          ) : (
            <>
              {/* ✅ ITEM DETAILS */}
              <h4>Order Items</h4>

              {items.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "6px"
                  }}
                >
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>₹{item.line_total}</span>
                </div>
              ))}

              <hr />

              <p>Subtotal: ₹{bill.total}</p>
              <p>Tax (5%): ₹{bill.tax}</p>
              <h4>Grand Total: ₹{bill.grand_total}</h4>

              {bill.paid === 0 ? (
                <>
                  <input
                    placeholder="Customer Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />

                  <input
                    placeholder="Customer Mobile Number"
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value)}
                  />

                  <button style={{ marginTop: "10px" }} onClick={payBill}>
                    Pay Bill
                  </button>
                </>
              ) : (
                <p style={{ color: "green" }}>
                  ✔ Paid on {new Date(bill.paid_at).toLocaleString()}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default BillingSystem;
