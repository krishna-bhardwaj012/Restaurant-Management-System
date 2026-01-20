const express = require("express");
const db = require("../config/db");
const Bill = require("../models/Bill");
const Table = require("../models/Table");
const auth = require("../middleware/auth");

const router = express.Router();

/*
====================================
 GENERATE / FETCH BILL (CASHIER)
====================================
*/
router.post("/:orderId", auth(["CASHIER"]), async (req, res) => {
  try {
    const { orderId } = req.params;

    // 1️⃣ Fetch order
    const [[order]] = await db.query(
      "SELECT id, status FROM orders WHERE id = ?",
      [orderId]
    );

    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }

    if (order.status !== "BILLED") {
      return res.status(400).json({
        msg: "Bill can be generated only for BILLED orders"
      });
    }

    // 2️⃣ Check existing bill
    let [[bill]] = await db.query(
      "SELECT * FROM bills WHERE order_id = ?",
      [orderId]
    );

    // 3️⃣ If bill does NOT exist → generate
    if (!bill) {
      const [itemsForCalc] = await db.query(
        `
        SELECT mi.price, oi.quantity
        FROM order_items oi
        JOIN menu_items mi ON mi.id = oi.menu_item_id
        WHERE oi.order_id = ?
        `,
        [orderId]
      );

      if (!itemsForCalc.length) {
        return res.status(400).json({ msg: "Order has no items" });
      }

      const total = itemsForCalc.reduce(
        (sum, i) => sum + i.price * i.quantity,
        0
      );
      const tax = +(total * 0.05).toFixed(2);
      const grand_total = +(total + tax).toFixed(2);

      await Bill.create(orderId, total, tax, grand_total);

      [[bill]] = await db.query(
        "SELECT * FROM bills WHERE order_id = ?",
        [orderId]
      );
    }

    // 4️⃣ Fetch bill items (IMPORTANT)
    const [items] = await db.query(
      `
      SELECT
        mi.name,
        mi.price,
        oi.quantity,
        (mi.price * oi.quantity) AS line_total
      FROM order_items oi
      JOIN menu_items mi ON mi.id = oi.menu_item_id
      WHERE oi.order_id = ?
      `,
      [orderId]
    );

    res.json({
      bill,
      items
    });

  } catch (err) {
    console.error("Generate bill error:", err);
    res.status(500).json({ msg: "Failed to generate bill" });
  }
});

/*
====================================
 GET BILL (CASHIER) ✅ UPDATED
====================================
*/
router.get("/:orderId", auth(["CASHIER"]), async (req, res) => {
  try {
    const { orderId } = req.params;

    const [[bill]] = await db.query(
      "SELECT * FROM bills WHERE order_id = ?",
      [orderId]
    );

    if (!bill) {
      return res.status(404).json({ msg: "Bill not found" });
    }

    const [items] = await db.query(
      `
      SELECT
        mi.name,
        mi.price,
        oi.quantity,
        (mi.price * oi.quantity) AS line_total
      FROM order_items oi
      JOIN menu_items mi ON mi.id = oi.menu_item_id
      WHERE oi.order_id = ?
      `,
      [orderId]
    );

    res.json({
      bill,
      items
    });

  } catch (err) {
    console.error("Fetch bill error:", err);
    res.status(500).json({ msg: "Failed to fetch bill" });
  }
});

/*
====================================
 PAY BILL (CASHIER) ✅ CUSTOMER DETAILS
====================================
*/
router.post("/:orderId/pay", auth(["CASHIER"]), async (req, res) => {
  try {
    const { orderId } = req.params;
    const { customer_name, customer_mobile } = req.body;

    if (!customer_name || !customer_mobile) {
      return res.status(400).json({
        msg: "Customer name and mobile number are required"
      });
    }

    const [[order]] = await db.query(
      "SELECT table_id, status FROM orders WHERE id = ?",
      [orderId]
    );

    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }

    if (order.status !== "BILLED") {
      return res.status(400).json({
        msg: "Only BILLED orders can be paid"
      });
    }

    const [[bill]] = await db.query(
      "SELECT paid FROM bills WHERE order_id = ?",
      [orderId]
    );

    if (!bill) {
      return res.status(400).json({
        msg: "Bill not generated yet"
      });
    }

    if (bill.paid) {
      return res.status(400).json({
        msg: "Bill already paid"
      });
    }

    await db.query(
      `
      UPDATE bills
      SET
        customer_name = ?,
        customer_mobile = ?,
        paid = 1,
        paid_at = NOW()
      WHERE order_id = ?
      `,
      [customer_name, customer_mobile, orderId]
    );

    await db.query(
      "UPDATE orders SET status = 'CLOSED' WHERE id = ?",
      [orderId]
    );

    await Table.updateStatus(order.table_id, "AVAILABLE");

    res.json({
      msg: "Payment successful. Bill saved with customer details."
    });

  } catch (err) {
    console.error("Pay bill error:", err);
    res.status(500).json({ msg: "Failed to process payment" });
  }
});

module.exports = router;
