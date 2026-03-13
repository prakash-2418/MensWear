const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { getDB, saveDB } = require('../db');

// Create Razorpay order
router.post('/create-razorpay-order', async (req, res) => {
  try {
    const { amount } = req.body;

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    const options = {
      amount: Math.round(amount * 100), // Razorpay expects paise
      currency: 'INR',
      receipt: 'order_' + Date.now()
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (err) {
    console.error('Razorpay order error:', err);
    res.status(500).json({ error: 'Failed to create payment order' });
  }
});

// Verify Razorpay payment
router.post('/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest('hex');

    if (expectedSign === razorpay_signature) {
      res.json({ verified: true });
    } else {
      res.status(400).json({ verified: false, error: 'Payment verification failed' });
    }
  } catch (err) {
    console.error('Verify payment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Place order
router.post('/', (req, res) => {
  try {
    const { customer_name, phone, address, total_amount, payment_id, razorpay_order_id, items } = req.body;
    const db = getDB();

    db.run(
      "INSERT INTO orders (customer_name, phone, address, total_amount, payment_id, razorpay_order_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [customer_name, phone, address, parseFloat(total_amount), payment_id || '', razorpay_order_id || '', 'confirmed']
    );

    const orderResult = db.exec("SELECT last_insert_rowid() as id");
    const orderId = orderResult[0].values[0][0];

    // Insert order items
    if (items && items.length > 0) {
      const stmt = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price, size) VALUES (?, ?, ?, ?, ?)");
      items.forEach(item => {
        stmt.run([orderId, item.product_id, item.quantity, parseFloat(item.price), item.size || 'M']);
      });
      stmt.free();

      // Update stock
      items.forEach(item => {
        db.run("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?", [item.quantity, item.product_id, item.quantity]);
      });
    }

    saveDB();

    res.status(201).json({
      message: 'Order placed successfully',
      order_id: orderId
    });
  } catch (err) {
    console.error('Place order error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
