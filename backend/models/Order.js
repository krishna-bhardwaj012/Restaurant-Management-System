const db = require('../config/db');

exports.createOrder = (tableId) =>
  db.query(
    'INSERT INTO orders (table_id) VALUES (?)',
    [tableId]
  );

exports.addItem = (orderId, menuItemId, quantity) =>
  db.query(
    'INSERT INTO order_items (order_id, menu_item_id, quantity) VALUES (?,?,?)',
    [orderId, menuItemId, quantity]
  );
