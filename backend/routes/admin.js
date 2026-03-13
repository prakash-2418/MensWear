const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const authMiddleware = require('../middleware/auth');
const { getDB, saveDB } = require('../db');

// Multer config for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Admin Login
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;
    const db = getDB();

    const result = db.exec("SELECT * FROM users WHERE username = ?", [username]);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result[0].values[0];
    const cols = result[0].columns;
    const userObj = {};
    cols.forEach((col, i) => { userObj[col] = user[i]; });

    const validPassword = bcrypt.compareSync(password, userObj.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: userObj.id, username: userObj.username, role: userObj.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: userObj.id, username: userObj.username, role: userObj.role } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add Product
router.post('/products', authMiddleware, upload.single('image'), (req, res) => {
  try {
    const { name, category, price, size, color, description, stock, trending } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : '';
    const db = getDB();

    db.run(
      "INSERT INTO products (name, category, price, size, color, description, stock, image_url, trending) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [name, category, parseFloat(price), size || 'M', color || '', description || '', parseInt(stock) || 0, image_url, trending === 'true' || trending === '1' ? 1 : 0]
    );
    saveDB();

    const result = db.exec("SELECT last_insert_rowid() as id");
    const newId = result[0].values[0][0];

    res.status(201).json({ message: 'Product added successfully', id: newId });
  } catch (err) {
    console.error('Add product error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update Product
router.put('/products/:id', authMiddleware, upload.single('image'), (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, size, color, description, stock, trending } = req.body;
    const db = getDB();

    let image_url = req.body.image_url || '';
    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;
    }

    db.run(
      "UPDATE products SET name=?, category=?, price=?, size=?, color=?, description=?, stock=?, image_url=?, trending=? WHERE id=?",
      [name, category, parseFloat(price), size || 'M', color || '', description || '', parseInt(stock) || 0, image_url, trending === 'true' || trending === '1' ? 1 : 0, parseInt(id)]
    );
    saveDB();

    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete Product
router.delete('/products/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    db.run("DELETE FROM products WHERE id = ?", [parseInt(id)]);
    saveDB();
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all orders (admin)
router.get('/orders', authMiddleware, (req, res) => {
  try {
    const db = getDB();
    const result = db.exec("SELECT * FROM orders ORDER BY created_at DESC");
    if (result.length === 0) return res.json([]);

    const cols = result[0].columns;
    const orders = result[0].values.map(row => {
      const obj = {};
      cols.forEach((col, i) => { obj[col] = row[i]; });

      // Get order items
      const itemsResult = db.exec(
        "SELECT oi.*, p.name as product_name, p.image_url FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?",
        [obj.id]
      );
      if (itemsResult.length > 0) {
        const itemCols = itemsResult[0].columns;
        obj.items = itemsResult[0].values.map(itemRow => {
          const itemObj = {};
          itemCols.forEach((col, i) => { itemObj[col] = itemRow[i]; });
          return itemObj;
        });
      } else {
        obj.items = [];
      }

      return obj;
    });

    res.json(orders);
  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update order status
router.put('/orders/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const db = getDB();
    db.run("UPDATE orders SET status = ? WHERE id = ?", [status, parseInt(id)]);
    saveDB();
    res.json({ message: 'Order status updated' });
  } catch (err) {
    console.error('Update order error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Dashboard stats (enhanced with chart data)
router.get('/stats', authMiddleware, (req, res) => {
  try {
    const db = getDB();

    // Basic counts
    const productsCount = db.exec("SELECT COUNT(*) FROM products");
    const ordersCount = db.exec("SELECT COUNT(*) FROM orders");
    const revenue = db.exec("SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status != 'cancelled'");
    const pendingOrders = db.exec("SELECT COUNT(*) FROM orders WHERE status = 'pending'");

    // Order status breakdown (for Doughnut chart)
    const statusCounts = { pending: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0 };
    const statusResult = db.exec("SELECT status, COUNT(*) as count FROM orders GROUP BY status");
    if (statusResult.length > 0) {
      statusResult[0].values.forEach(row => {
        statusCounts[row[0]] = row[1];
      });
    }

    // Category-wise product counts (for Bar chart)
    const categoryData = { labels: [], counts: [] };
    const catResult = db.exec("SELECT category, COUNT(*) as count FROM products GROUP BY category ORDER BY count DESC");
    if (catResult.length > 0) {
      catResult[0].values.forEach(row => {
        categoryData.labels.push(row[0]);
        categoryData.counts.push(row[1]);
      });
    }

    // Revenue by category (for Bar chart)
    const revByCategory = { labels: [], amounts: [] };
    const revCatResult = db.exec(
      "SELECT p.category, COALESCE(SUM(oi.price * oi.quantity), 0) as total FROM order_items oi JOIN products p ON oi.product_id = p.id JOIN orders o ON oi.order_id = o.id WHERE o.status != 'cancelled' GROUP BY p.category ORDER BY total DESC"
    );
    if (revCatResult.length > 0) {
      revCatResult[0].values.forEach(row => {
        revByCategory.labels.push(row[0]);
        revByCategory.amounts.push(row[1]);
      });
    }

    // Recent 7 orders for activity list
    const recentOrders = [];
    const recentResult = db.exec("SELECT id, customer_name, total_amount, status, created_at FROM orders ORDER BY id DESC LIMIT 7");
    if (recentResult.length > 0) {
      const cols = recentResult[0].columns;
      recentResult[0].values.forEach(row => {
        const obj = {};
        cols.forEach((col, i) => { obj[col] = row[i]; });
        recentOrders.push(obj);
      });
    }

    // Low stock products (stock < 15)
    const lowStock = [];
    const lowStockResult = db.exec("SELECT id, name, stock, category FROM products WHERE stock < 15 ORDER BY stock ASC LIMIT 5");
    if (lowStockResult.length > 0) {
      const cols = lowStockResult[0].columns;
      lowStockResult[0].values.forEach(row => {
        const obj = {};
        cols.forEach((col, i) => { obj[col] = row[i]; });
        lowStock.push(obj);
      });
    }

    // Total stock value
    const stockValue = db.exec("SELECT COALESCE(SUM(price * stock), 0) FROM products");

    res.json({
      totalProducts: productsCount[0]?.values[0][0] || 0,
      totalOrders: ordersCount[0]?.values[0][0] || 0,
      totalRevenue: revenue[0]?.values[0][0] || 0,
      pendingOrders: pendingOrders[0]?.values[0][0] || 0,
      stockValue: stockValue[0]?.values[0][0] || 0,
      orderStatusBreakdown: statusCounts,
      categoryProducts: categoryData,
      revenueByCategory: revByCategory,
      recentOrders,
      lowStockProducts: lowStock
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
