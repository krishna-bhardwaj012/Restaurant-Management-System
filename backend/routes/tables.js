const express = require('express');
const Table = require('../models/Table');
const auth = require('../middleware/auth');

const router = express.Router();

/*
====================================
 GET ALL TABLES
 Accessible by all logged-in roles
====================================
*/
router.get(
  '/',
  auth(['MANAGER', 'WAITER', 'CASHIER']),
  async (req, res) => {
    try {
      const [rows] = await Table.getAll();
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ msg: 'Failed to fetch tables' });
    }
  }
);

/*
====================================
 ADD NEW TABLE
 MANAGER ONLY
 EXPECTS: { tableNumber }
====================================
*/
router.post(
  '/',
  auth(['MANAGER']),
  async (req, res) => {
    try {
      const { tableNumber } = req.body;

      if (!tableNumber) {
        return res.status(400).json({ msg: 'tableNumber is required' });
      }

      await Table.create(tableNumber);
      res.json({ msg: 'Table added successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ msg: 'Failed to add table' });
    }
  }
);

module.exports = router;
