const db = require('../config/db');

exports.getAll = () =>
  db.query('SELECT * FROM menu_items');

exports.create = (name, price, category) =>
  db.query(
    'INSERT INTO menu_items (name, price, category) VALUES (?,?,?)',
    [name, price, category]
  );
