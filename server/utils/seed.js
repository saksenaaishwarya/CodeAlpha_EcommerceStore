/**
 * Database seeder — wipes products/users and inserts demo data.
 *
 *   npm run seed          → import sample data
 *   node server/utils/seed.js --destroy   → clear all data
 *
 * Demo accounts created:
 *   admin@store.com / admin123  (role: admin — can manage products)
 *   demo@store.com  / demo123   (role: user)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const User = require('../models/User');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

const products = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description:
      'Over-ear Bluetooth headphones with active noise cancellation, 30-hour battery life and plush memory-foam cushions for all-day comfort.',
    category: 'Electronics',
    price: 199.99,
    rating: 4.7,
    stock: 25,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Smart Fitness Watch',
    description:
      'Track heart rate, sleep, steps and 20+ workout modes. Water-resistant with a bright AMOLED display and 7-day battery.',
    category: 'Electronics',
    price: 129.0,
    rating: 4.4,
    stock: 40,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Mechanical Keyboard',
    description:
      'Compact 75% mechanical keyboard with hot-swappable switches, RGB backlighting and a durable aluminium frame.',
    category: 'Electronics',
    price: 89.5,
    rating: 4.6,
    stock: 0,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Classic Leather Backpack',
    description:
      'Handcrafted full-grain leather backpack with a padded laptop sleeve and antique brass hardware. Ages beautifully with use.',
    category: 'Fashion',
    price: 149.99,
    rating: 4.8,
    stock: 15,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Minimalist Analog Watch',
    description:
      'A timeless minimalist watch with a genuine leather strap, sapphire-coated glass and Japanese quartz movement.',
    category: 'Fashion',
    price: 79.0,
    rating: 4.3,
    stock: 30,
    imageUrl: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Running Sneakers',
    description:
      'Lightweight breathable running shoes with responsive cushioning and a flexible knit upper for everyday training.',
    category: 'Fashion',
    price: 110.0,
    rating: 4.5,
    stock: 22,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Stainless Steel Cookware Set',
    description:
      '10-piece tri-ply stainless steel cookware set with ergonomic handles. Induction-ready and dishwasher safe.',
    category: 'Home & Kitchen',
    price: 229.99,
    rating: 4.6,
    stock: 12,
    imageUrl: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Aromatic Soy Candle',
    description:
      'Hand-poured soy wax candle with notes of sandalwood and vanilla. 50-hour burn time in a reusable glass jar.',
    category: 'Home & Kitchen',
    price: 24.5,
    rating: 4.2,
    stock: 60,
    imageUrl: 'https://images.unsplash.com/photo-1602874801006-94c9a5ce3a3b?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Ceramic Pour-Over Coffee Set',
    description:
      'Elegant ceramic pour-over dripper with a matching carafe. Brews a clean, full-flavoured cup every morning.',
    category: 'Home & Kitchen',
    price: 42.0,
    rating: 4.4,
    stock: 18,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Bestselling Novel — "The Long Road"',
    description:
      'An award-winning literary novel about resilience and belonging. Paperback edition, 384 pages.',
    category: 'Books',
    price: 16.99,
    rating: 4.9,
    stock: 100,
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Hardcover Cookbook — "Everyday Feast"',
    description:
      '120 approachable recipes for weeknight dinners, with full-page photography and make-ahead tips.',
    category: 'Books',
    price: 28.0,
    rating: 4.5,
    stock: 35,
    imageUrl: 'https://images.unsplash.com/photo-1589998059171-988d887df646?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Yoga Mat with Carry Strap',
    description:
      'Non-slip 6mm TPE yoga mat with alignment lines and an included carry strap. Eco-friendly and easy to clean.',
    category: 'Sports',
    price: 34.99,
    rating: 4.3,
    stock: 45,
    imageUrl: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=600&q=80',
  },
];

const users = [
  { name: 'Store Admin', email: 'admin@store.com', password: 'admin123', role: 'admin' },
  { name: 'Demo User', email: 'demo@store.com', password: 'demo123', role: 'user' },
];

const run = async () => {
  await connectDB();
  const destroy = process.argv.includes('--destroy');

  try {
    await Promise.all([
      Product.deleteMany(),
      User.deleteMany(),
      Cart.deleteMany(),
      Order.deleteMany(),
    ]);

    if (destroy) {
      console.log('🗑️  All data destroyed.');
    } else {
      await Product.insertMany(products);
      // create() (not insertMany) so the pre-save hook hashes passwords
      await User.create(users);
      console.log(`✅ Seeded ${products.length} products and ${users.length} users.`);
      console.log('   Admin login: admin@store.com / admin123');
      console.log('   User  login: demo@store.com  / demo123');
    }
  } catch (err) {
    console.error(`❌ Seed failed: ${err.message}`);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
};

run();
