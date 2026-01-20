const db = require('../config/db');

exports.findByEmail = (email) =>
  db.query('SELECT * FROM users WHERE email = ?', [email]);

exports.create = (name, email, password, role) =>
  db.query(
    'INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)',
    [name, email, password, role]
  );
