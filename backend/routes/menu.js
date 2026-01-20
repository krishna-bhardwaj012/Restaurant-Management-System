const express = require('express');
const Menu = require('../models/MenuItem');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth(), async (req, res) => {
  const [rows] = await Menu.getAll();
  res.json(rows);
});

router.post('/', auth(['MANAGER']), async (req, res) => {
  const { name, price, category } = req.body;
  await Menu.create(name, price, category);
  res.json({ msg: 'Menu item added' });
});

module.exports = router;
