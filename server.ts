import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = 'techshop-secret-key';
const dbPath = path.join(__dirname, 'techshop.db');
console.log(`Initializing database at: ${dbPath}`);
const db = new Database(dbPath);

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price REAL,
    category TEXT,
    description TEXT,
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    total REAL,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed Products if empty
try {
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
  console.log(`Current product count: ${productCount.count}`);
  
  const products = [
    ['iPhone 15 Pro', 999.99, 'Smartphones', 'The latest iPhone with titanium design.', 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&q=80'],
    ['MacBook Air M3', 1099.00, 'Laptops', 'Supercharged by M3 chip.', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80'],
    ['Sony WH-1000XM5', 349.99, 'Accessories', 'Industry-leading noise canceling headphones.', 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80'],
    ['Samsung Galaxy S24', 799.99, 'Smartphones', 'Galaxy AI is here.', 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&q=80'],
    ['iPad Pro', 799.00, 'Tablets', 'The ultimate iPad experience.', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80'],
    ['Logitech MX Master 3S', 99.00, 'Accessories', 'Performance wireless mouse.', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80'],
  ];

  if (productCount.count === 0) {
    console.log('Seeding products into database...');
    const insert = db.prepare('INSERT INTO products (name, price, category, description, image) VALUES (?, ?, ?, ?, ?)');
    for (const p of products) insert.run(...p);
    console.log('Seeding complete.');
  } else {
    console.log('Updating product images...');
    const update = db.prepare('UPDATE products SET image = ? WHERE name = ?');
    for (const p of products) {
      update.run(p[4], p[0]);
    }
    console.log('Update complete.');
  }
} catch (error) {
  console.error('Database seeding error:', error);
}

async function startServer() {
  const app = express();
  // Railway assigns a port via process.env.PORT. Fallback to 3000 for local/AI Studio.
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());
  app.use(cookieParser());

  // Health Check for Railway/Vercel
  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', uptime: process.uptime() });
  });

  // Multer for file uploads
  const upload = multer({ dest: 'uploads/' });

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  // --- API ROUTES ---

  // Products
  app.get('/api/products', (req, res) => {
    const { search, category, page = 1 } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params: any[] = [];

    if (search) {
      query += ' AND name LIKE ?';
      params.push(`%${search}%`);
    }
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    const products = db.prepare(query).all(...params);
    res.json(products);
  });

  app.get('/api/products/:id', (req, res) => {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    // Custom header for testing
    res.setHeader('X-Product-Source', 'TechShop-DB');
    res.json(product);
  });

  // Auth
  app.post('/api/register', (req, res) => {
    const { email, password, name } = req.body;
    try {
      const info = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)').run(email, password, name);
      res.status(201).json({ id: info.lastInsertRowid });
    } catch (err) {
      res.status(400).json({ error: 'Email already exists' });
    }
  });

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password) as any;
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '1h' });
    res.cookie('token', token, { httpOnly: true, secure: true, sameSite: 'none' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  });

  app.post('/api/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out' });
  });

  app.get('/api/profile', authenticate, (req: any, res) => {
    res.json(req.user);
  });

  // --- TEST ENDPOINTS FOR FIDDLER ---

  // Echo Headers
  app.all('/api/test/headers', (req, res) => {
    res.json({
      method: req.method,
      headers: req.headers,
      query: req.query,
      body: req.body
    });
  });

  // Cookie Manipulation
  app.get('/api/test/cookies', (req, res) => {
    const { name, value, action } = req.query;
    if (action === 'set' && name && value) {
      res.cookie(name as string, value as string, { httpOnly: false });
      return res.json({ message: `Cookie ${name} set to ${value}` });
    }
    res.json({ cookies: req.cookies });
  });

  // File Upload
  app.post('/api/test/upload', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({
      message: 'File uploaded successfully',
      file: req.file
    });
  });

  // File Download
  app.get('/api/test/download', (req, res) => {
    const filePath = path.join(__dirname, 'package.json'); // Just download package.json as a test
    res.setHeader('Content-Disposition', 'attachment; filename="test-download.json"');
    res.sendFile(filePath);
  });

  // Error Simulation
  app.get('/api/test/error', (req, res) => {
    const code = parseInt(req.query.code as string) || 500;
    res.status(code).json({
      error: `Simulated Error ${code}`,
      timestamp: new Date().toISOString()
    });
  });

  // Redirect Simulation
  app.get('/api/test/redirect', (req, res) => {
    const to = (req.query.to as string) || '/';
    res.redirect(302, to);
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Frontend build (dist/index.html) not found. Please run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log('=========================================');
    console.log(`🚀 TechShop Server is LIVE on port ${PORT}`);
    console.log(`📁 Database: ${dbPath}`);
    console.log('=========================================');
  });
}

startServer();
