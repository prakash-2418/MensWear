const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'database.sqlite');

let db;

async function initDB() {
  const SQL = await initSqlJs();

  // Load existing database or create new one
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'admin'
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      size TEXT DEFAULT 'M',
      color TEXT DEFAULT '',
      description TEXT DEFAULT '',
      stock INTEGER DEFAULT 0,
      image_url TEXT DEFAULT '',
      trending INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      total_amount REAL NOT NULL,
      payment_id TEXT DEFAULT '',
      razorpay_order_id TEXT DEFAULT '',
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      size TEXT DEFAULT 'M',
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  // Seed admin user if not exists
  const adminCheck = db.exec("SELECT * FROM users WHERE username = 'admin'");
  if (adminCheck.length === 0) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", ['admin', hashedPassword, 'admin']);
    console.log('✅ Default admin user created (admin / admin123)');
  }

  // Seed sample products if empty
  const productCheck = db.exec("SELECT COUNT(*) as count FROM products");
  const productCount = productCheck[0]?.values[0][0] || 0;

  if (productCount === 0) {
    const sampleProducts = [
      ['Classic White Shirt', 'Shirt', 1299, 'S,M,L,XL,XXL', 'White', 'Premium cotton formal white shirt with a modern slim fit. Perfect for office wear and formal occasions.', 50, '', 1],
      ['Slim Fit Black Jeans', 'Jeans', 1899, 'S,M,L,XL', 'Black', 'Stretchable slim fit black jeans with premium denim fabric. Comfortable for all-day wear.', 35, '', 1],
      ['Royal Blue Kurta', 'Kurta', 2499, 'M,L,XL,XXL', 'Blue', 'Elegant royal blue kurta with intricate embroidery. Perfect for festivals and celebrations.', 20, '', 1],
      ['Grey Formal Trouser', 'Formal', 1599, 'M,L,XL', 'Grey', 'Premium wool-blend formal trousers with a tailored fit. Ideal for professional settings.', 40, '', 0],
      ['Printed Casual T-Shirt', 'T-Shirt', 799, 'S,M,L,XL', 'Navy', 'Trendy printed t-shirt made from 100% organic cotton. Soft and breathable.', 60, '', 1],
      ['Chino Pants Beige', 'Pant', 1499, 'M,L,XL', 'Beige', 'Classic beige chino pants with a relaxed fit. Great for casual outings.', 45, '', 0],
      ['Mandarin Collar Shirt', 'Shirt', 1699, 'S,M,L,XL', 'Black', 'Stylish mandarin collar shirt in black. A modern twist on the classic shirt.', 30, '', 1],
      ['Denim Jacket Blue', 'Shirt', 2999, 'M,L,XL', 'Blue', 'Classic blue denim jacket with vintage wash. A wardrobe essential for layering.', 15, '', 1],
      ['Formal Black Shirt', 'Formal', 1499, 'S,M,L,XL,XXL', 'Black', 'Sleek formal black shirt with a satin finish. Perfect for evening events.', 25, '', 0],
      ['Cargo Pants Olive', 'Pant', 1799, 'M,L,XL', 'Olive', 'Stylish olive cargo pants with multiple pockets. Rugged and durable.', 30, '', 1],
      ['V-Neck Cotton T-Shirt', 'T-Shirt', 699, 'S,M,L,XL', 'White', 'Essential white v-neck t-shirt in premium combed cotton.', 80, '', 0],
      ['Festive Gold Kurta', 'Kurta', 3499, 'M,L,XL,XXL', 'Gold', 'Luxurious gold-toned kurta with mirror work detailing. Wedding and festive special.', 10, '', 1],
    ];

    const stmt = db.prepare("INSERT INTO products (name, category, price, size, color, description, stock, image_url, trending) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    sampleProducts.forEach(p => {
      stmt.run(p);
    });
    stmt.free();
    console.log('✅ 12 sample products seeded');
  }

  saveDB();
  console.log('✅ Database initialized successfully');
  return db;
}

function saveDB() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

function getDB() {
  return db;
}

module.exports = { initDB, getDB, saveDB };
