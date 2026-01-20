const express = require("express");
const db = require("../config/db");
const Order = require("../models/Order");
const Table = require("../models/Table");
const auth = require("../middleware/auth");

const router = express.Router();

/*
====================================
 CREATE ORDER (WAITER)
 SOURCE OF TRUTH = TABLE STATUS
====================================
*/
router.post("/", auth(["WAITER"]), async (req, res) => {
  try {
    const { table_id, items } = req.body;

    if (!table_id || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ msg: "Invalid order data" });
    }

    /* =====================
       1️⃣ CHECK TABLE
    ===================== */
    const [[table]] = await db.query(
      "SELECT id, status FROM restaurant_tables WHERE id = ?",
      [table_id]
    );

    if (!table) {
      return res.status(404).json({ msg: "Table not found" });
    }

    if (table.status !== "AVAILABLE") {
      return res.status(400).json({
        msg: `Table not available (status: ${table.status})`
      });
    }

    /* =====================
       2️⃣ AUTO-CLOSE GHOST ORDERS (IMPORTANT FIX)
    ===================== */
    await db.query(
      `
      UPDATE orders
      SET status = 'CLOSED'
      WHERE table_id = ?
      AND status IN ('CREATED', 'BILLED')
      `,
      [table_id]
    );

    /* =====================
       3️⃣ CREATE NEW ORDER
    ===================== */
    const [result] = await db.query(
      "INSERT INTO orders (table_id, status) VALUES (?, 'CREATED')",
      [table_id]
    );

    const orderId = result.insertId;

    /* =====================
       4️⃣ ADD ORDER ITEMS
    ===================== */
    for (const item of items) {
      await Order.addItem(orderId, item.menu_item_id, item.quantity);
    }

    /* =====================
       5️⃣ UPDATE TABLE STATUS
    ===================== */
    await Table.updateStatus(table_id, "OCCUPIED");

    res.json({
      msg: "Order created successfully",
      orderId
    });

  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ msg: "Failed to create order" });
  }
});

/*
====================================
 REQUEST BILL (WAITER)
====================================
*/
router.post("/:orderId/request-bill", auth(["WAITER"]), async (req, res) => {
  try {
    const { orderId } = req.params;

    const [[order]] = await db.query(
      "SELECT table_id, status FROM orders WHERE id = ?",
      [orderId]
    );

    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }

    if (order.status !== "CREATED") {
      return res.status(400).json({
        msg: "Order is not eligible for billing"
      });
    }

    await db.query(
      "UPDATE orders SET status = 'BILLED' WHERE id = ?",
      [orderId]
    );

    await Table.updateStatus(order.table_id, "BILL_REQUESTED");

    res.json({ msg: "Bill requested successfully" });

  } catch (err) {
    console.error("Request bill error:", err);
    res.status(500).json({ msg: "Failed to request bill" });
  }
});

/*
====================================
 GET WAITER ACTIVE ORDERS
====================================
*/
router.get("/my", auth(["WAITER"]), async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT o.id, o.status, rt.table_number
      FROM orders o
      JOIN restaurant_tables rt ON rt.id = o.table_id
      WHERE o.status = 'CREATED'
    `);

    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch orders" });
  }
});

/*
====================================
 GET ALL ORDERS (CASHIER / MANAGER)
====================================
*/
router.get("/", auth(["CASHIER", "MANAGER"]), async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT o.id, o.status, rt.table_number
      FROM orders o
      JOIN restaurant_tables rt ON rt.id = o.table_id
      ORDER BY o.created_at DESC
    `);

    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch orders" });
  }
});

module.exports = router;
