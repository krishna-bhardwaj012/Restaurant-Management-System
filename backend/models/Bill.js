const db = require('../config/db');

/*
====================================
 CREATE BILL
 - Stores subtotal, tax, grand total
 - paid defaults to FALSE
====================================
*/
exports.create = async (orderId, subtotal, tax, grandTotal) => {
  return db.query(
    `INSERT INTO bills (order_id, total, tax, grand_total, paid)
     VALUES (?, ?, ?, ?, FALSE)`,
    [orderId, subtotal, tax, grandTotal]
  );
};

/*
====================================
 MARK BILL AS PAID
====================================
*/
exports.markAsPaid = async (orderId) => {
  return db.query(
    `UPDATE bills
     SET paid = TRUE, paid_at = NOW()
     WHERE order_id = ?`,
    [orderId]
  );
};

/*
====================================
 GET BILL BY ORDER ID
====================================
*/
exports.getByOrderId = async (orderId) => {
  return db.query(
    `SELECT 
        id,
        order_id,
        total,
        tax,
        grand_total,
        paid,
        created_at,
        paid_at
     FROM bills
     WHERE order_id = ?`,
    [orderId]
  );
};

/*
====================================
 GET ALL BILLS
====================================
*/
exports.getAll = async () => {
  return db.query(
    `SELECT 
        id,
        order_id,
        total,
        tax,
        grand_total,
        paid,
        created_at,
        paid_at
     FROM bills
     ORDER BY created_at DESC`
  );
};
