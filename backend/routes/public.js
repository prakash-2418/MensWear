const express = require('express');
const router = express.Router();
const { getDB } = require('../db');

// Get all products with optional filters
router.get('/', (req, res) => {
  try {
    const { category, search, trending, sort } = req.query;
    const db = getDB();

    let query = "SELECT * FROM products WHERE 1=1";
    const params = [];

    if (category && category !== 'all') {
      query += " AND category = ?";
      params.push(category);
    }

    if (search) {
      query += " AND (name LIKE ? OR description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    if (trending === 'true') {
      query += " AND trending = 1";
    }

    if (sort === 'price_low') {
      query += " ORDER BY price ASC";
    } else if (sort === 'price_high') {
      query += " ORDER BY price DESC";
    } else if (sort === 'newest') {
      query += " ORDER BY created_at DESC";
    } else {
      query += " ORDER BY id DESC";
    }

    const result = db.exec(query, params);
    if (result.length === 0) return res.json([]);

    const cols = result[0].columns;
    const products = result[0].values.map(row => {
      const obj = {};
      cols.forEach((col, i) => { obj[col] = row[i]; });
      return obj;
    });

    res.json(products);
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single product
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();

    const result = db.exec("SELECT * FROM products WHERE id = ?", [parseInt(id)]);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const cols = result[0].columns;
    const product = {};
    cols.forEach((col, i) => { product[col] = result[0].values[0][i]; });

    res.json(product);
  } catch (err) {
    console.error('Get product error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
