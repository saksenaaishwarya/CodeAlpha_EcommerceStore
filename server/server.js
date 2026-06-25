require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Fail fast if critical config is missing.
['MONGO_URI', 'JWT_SECRET'].forEach((key) => {
  if (!process.env[key]) {
    console.error(`❌ Missing required environment variable: ${key}`);
    process.exit(1);
  }
});

connectDB();

const app = express();

/* ───────────────────────── Security & parsing ───────────────────────── */
// Helmet sets safe HTTP headers. CSP is relaxed so the static frontend
// can load its own inline assets and remote product images.
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize()); // strip $ and . from keys → blocks NoSQL injection

if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

// Basic rate limiting on the API surface.
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' },
  })
);

/* ───────────────────────────── API routes ───────────────────────────── */
app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'API is running', time: new Date().toISOString() })
);

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

/* ──────────────────────── Serve the frontend ────────────────────────── */
const clientDir = path.join(__dirname, '..', 'client');
app.use(express.static(clientDir));

// Serve clean URLs for the multi-page frontend (e.g. /products → pages/products.html)
const pages = ['products', 'product', 'login', 'register', 'cart', 'checkout', 'success', 'orders', 'profile'];
pages.forEach((page) => {
  app.get(`/${page}`, (req, res) =>
    res.sendFile(path.join(clientDir, 'pages', `${page}.html`))
  );
});

/* ─────────────────────────── Error handling ─────────────────────────── */
// API 404s return JSON; everything else falls back to the SPA-style 404 page.
app.use('/api', notFound);
app.use((req, res) => res.status(404).sendFile(path.join(clientDir, 'pages', '404.html')));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
);
