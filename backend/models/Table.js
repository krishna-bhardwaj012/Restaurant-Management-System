const db = require("../config/db");

/*
====================================
 GET ALL TABLES
====================================
*/
exports.getAll = async () => {
  return db.query(`
    SELECT id, table_number, status
    FROM restaurant_tables
    ORDER BY table_number
  `);
};

/*
====================================
 CREATE NEW TABLE
====================================
*/
exports.create = async (tableNumber) => {
  return db.query(
    `INSERT INTO restaurant_tables (table_number, status)
     VALUES (?, 'AVAILABLE')`,
    [tableNumber]
  );
};

/*
====================================
 GET TABLE BY ID
====================================
*/
exports.getById = async (tableId) => {
  const [[table]] = await db.query(
    `SELECT id, table_number, status
     FROM restaurant_tables
     WHERE id = ?`,
    [tableId]
  );

  return table;
};

/*
====================================
 UPDATE TABLE STATUS
====================================
*/
exports.updateStatus = async (tableId, status) => {
  return db.query(
    `UPDATE restaurant_tables
     SET status = ?
     WHERE id = ?`,
    [status, tableId]
  );
};

/*
====================================
 FORCE RESET TABLE
 (AUTO-FIX GHOST ORDERS)
====================================
*/
exports.forceResetTable = async (tableId) => {
  // 1️⃣ Close all old orders
  await db.query(
    `UPDATE orders
     SET status = 'CLOSED'
     WHERE table_id = ? AND status != 'CLOSED'`,
    [tableId]
  );

  // 2️⃣ Mark table AVAILABLE
  await db.query(
    `UPDATE restaurant_tables
     SET status = 'AVAILABLE'
     WHERE id = ?`,
    [tableId]
  );
};
