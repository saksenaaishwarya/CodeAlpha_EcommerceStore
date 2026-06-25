# 🛍️ ShopEase — Full-Stack E-commerce Store

A complete, production-style e-commerce web application built with a **vanilla
JavaScript** frontend, an **Express.js** REST API, and a **MongoDB** database.
Created as **Task 1** of the **CodeAlpha** internship program.

> Frontend: HTML · CSS · JavaScript (no frameworks) — Backend: Node.js · Express — Database: MongoDB (Mongoose)

[![Node](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📖 Project Overview

ShopEase is a fully functional online store where users can browse products,
view rich product details, manage a database-backed shopping cart, register/log
in securely, and place orders. It demonstrates clean **MVC architecture**, a
secure **JWT + bcrypt** authentication flow, a well-structured **REST API**, and
a responsive, hand-built UI — all without any frontend framework.

**Author:** Aishwarya Saksena
🔗 GitHub: [github.com/saksenaaishwarya](https://github.com/saksenaaishwarya) ·
💼 LinkedIn: [aishwaryasaksena](https://www.linkedin.com/in/aishwaryasaksena/)

---

## ✨ Features

### Core
- **Product Listing** — grid of products with image, name, category, description, price, rating and stock status.
- **Product Details** — large image, full description, quantity selector, add-to-cart and related products.
- **Shopping Cart** — add, remove, update quantity, live total, empty cart, continue shopping. **Persisted in MongoDB** so it survives refresh and re-login.
- **Authentication** — register, login, logout. Passwords hashed with **bcrypt**, sessions via **JWT** (sent as httpOnly cookie *and* Bearer token). Private routes protected.
- **Order Processing** — review cart → enter shipping → confirm. Generates an Order ID, date, total amount and item snapshot; stored in MongoDB. Stock is decremented atomically.

### Bonus (implemented)
- 🔎 Product **search** · 🗂️ **category filter** · 💲 **price filter** · ↕️ **sorting**
- 📄 **Pagination** · ⏳ **loading spinners** · 🔔 **toast notifications**
- ❤️ **Wishlist** (localStorage) · 📦 **Order history** · 👤 **Profile page**
- 🧭 Clean URLs (`/products`, `/cart`, …) and a custom **404 page**

---

## 🧰 Tech Stack

| Layer        | Technology |
|--------------|------------|
| Frontend     | HTML5, CSS3 (variables, Flexbox, Grid, animations), Vanilla JavaScript (ES6) |
| Backend      | Node.js, Express.js |
| Database     | MongoDB with Mongoose ODM |
| Auth         | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Security     | Helmet, CORS, express-mongo-sanitize, express-rate-limit, express-validator |
| Tooling      | dotenv, morgan, nodemon |

---

## 📁 Folder Structure

```
CodeAlpha_EcommerceStore/
│
├── client/                     # Frontend (served as static files by Express)
│   ├── css/
│   │   └── style.css           # All styling (variables, grid/flex, responsive)
│   ├── js/
│   │   ├── config.js           # API base + constants
│   │   ├── api.js              # fetch wrapper (JWT, error handling)
│   │   ├── ui.js               # toasts, spinner, formatting helpers
│   │   ├── auth.js             # client auth state
│   │   ├── cart-service.js     # add-to-cart + header badge
│   │   ├── wishlist.js         # localStorage wishlist
│   │   ├── components.js       # reusable product-card renderer
│   │   ├── main.js             # shared header/footer + nav
│   │   └── home|products|product|cart|checkout|success|orders|profile|login|register.js
│   ├── images/                 # optional local assets
│   ├── pages/                  # products, product, login, register, cart,
│   │                           #   checkout, success, orders, profile, 404
│   └── index.html              # Home page
│
├── server/                     # Backend (Express REST API)
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/            # auth, product, cart, order logic
│   ├── middleware/             # auth (JWT), error handler, validation
│   ├── models/                 # User, Product, Cart, Order (Mongoose)
│   ├── routes/                 # /api/auth, /api/products, /api/cart, /api/orders
│   ├── utils/                  # generateToken, asyncHandler, seed
│   └── server.js               # App entry point
│
├── .env.example                # Sample environment variables
├── .gitignore
├── LICENSE                     # MIT
├── package.json
└── README.md
```

---

## ⚙️ Installation

> **Prerequisites:** [Node.js](https://nodejs.org) v18+ and a MongoDB database
> (local [MongoDB Community](https://www.mongodb.com/try/download/community) or a
> free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

```bash
# 1. Clone the repository
git clone https://github.com/saksenaaishwarya/CodeAlpha_EcommerceStore.git
cd CodeAlpha_EcommerceStore

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env        # Windows: copy .env.example .env
#   …then edit .env with your MongoDB URI and a JWT secret

# 4. Seed the database with sample products + demo users
npm run seed

# 5. Start the server
npm run dev                 # development (auto-reload)
# or
npm start                   # production
```

Then open **http://localhost:5000** in your browser.

---

## 🔐 Environment Variables

Create a `.env` file in the project root (see `.env.example`):

| Variable         | Description                                  | Example |
|------------------|----------------------------------------------|---------|
| `PORT`           | Port the server listens on                   | `5000` |
| `NODE_ENV`       | `development` or `production`                | `development` |
| `MONGO_URI`      | MongoDB connection string                    | `mongodb://127.0.0.1:27017/ecommerce_store` |
| `JWT_SECRET`     | Secret used to sign JWTs (use a long random) | `a_very_long_random_string` |
| `JWT_EXPIRES_IN` | Token lifetime                               | `7d` |
| `CLIENT_URL`     | Allowed CORS origin                          | `http://localhost:5000` |

---

## ▶️ Running the Project

| Command         | Description |
|-----------------|-------------|
| `npm start`     | Run the server in production mode |
| `npm run dev`   | Run with **nodemon** (auto-restart on change) |
| `npm run seed`  | Wipe & insert sample products + demo users |
| `node server/utils/seed.js --destroy` | Clear all data |

**Demo accounts** (created by the seeder):

| Role  | Email             | Password   | Can do |
|-------|-------------------|------------|--------|
| User  | `demo@store.com`  | `demo123`  | Shop, cart, orders |
| Admin | `admin@store.com` | `admin123` | Also create/update/delete products |

---

## 🔌 API Documentation

Base URL: `http://localhost:5000/api`
Protected routes require a JWT (sent automatically as a cookie, or as
`Authorization: Bearer <token>`).

### Auth
| Method | Endpoint              | Access  | Description |
|--------|-----------------------|---------|-------------|
| POST   | `/api/auth/register`  | Public  | Register a new user |
| POST   | `/api/auth/login`     | Public  | Log in, returns JWT |
| POST   | `/api/auth/logout`    | Private | Clear auth cookie |
| GET    | `/api/auth/profile`   | Private | Current user profile |

### Products
| Method | Endpoint                  | Access      | Description |
|--------|---------------------------|-------------|-------------|
| GET    | `/api/products`           | Public      | List (supports `search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`) |
| GET    | `/api/products/categories`| Public      | Distinct categories |
| GET    | `/api/products/:id`       | Public      | Single product + related |
| POST   | `/api/products`           | Admin       | Create product |
| PUT    | `/api/products/:id`       | Admin       | Update product |
| DELETE | `/api/products/:id`       | Admin       | Delete product |

### Cart  *(all private)*
| Method | Endpoint          | Description |
|--------|-------------------|-------------|
| GET    | `/api/cart`       | Get current user's cart |
| POST   | `/api/cart`       | Add item `{ productId, quantity }` |
| PUT    | `/api/cart/:id`   | Update line quantity `{ quantity }` (`:id` = productId) |
| DELETE | `/api/cart/:id`   | Remove a single line |
| DELETE | `/api/cart`       | Empty the entire cart |

### Orders  *(all private)*
| Method | Endpoint          | Description |
|--------|-------------------|-------------|
| POST   | `/api/orders`     | Place order from cart `{ shippingAddress }` |
| GET    | `/api/orders`     | Current user's order history |
| GET    | `/api/orders/:id` | Single order (owner only) |

**Example — login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@store.com","password":"demo123"}'
```

---

## 🗃️ Database Collections

**Users** — `name`, `email` (unique), `password` (bcrypt hash), `role`, `createdAt`
**Products** — `name`, `description`, `category`, `price`, `rating`, `stock`, `imageUrl`
**Carts** — `user`, `items[{ product, quantity }]` (one per user)
**Orders** — `user`, `orderItems[{ product, name, price, imageUrl, quantity }]`, `shippingAddress`, `totalPrice`, `status`, `createdAt` (order date)

---

## 📸 Screenshots

> _Add screenshots / GIFs here before submission._

| Home | Products | Product Details |
|------|----------|-----------------|
| _`screenshots/home.png`_ | _`screenshots/products.png`_ | _`screenshots/product.png`_ |

| Cart | Checkout | Order Success |
|------|----------|---------------|
| _`screenshots/cart.png`_ | _`screenshots/checkout.png`_ | _`screenshots/success.png`_ |

---

## 🔒 Security

- **bcrypt** password hashing (salted, never stored in plaintext).
- **JWT** auth with httpOnly cookies + Bearer-token fallback.
- **Helmet** secure HTTP headers · **CORS** restricted to `CLIENT_URL`.
- **express-mongo-sanitize** blocks NoSQL/operator injection.
- **express-rate-limit** throttles the API surface.
- **express-validator** + Mongoose schema validation on all inputs.
- Secrets kept out of source via **environment variables**.

---

## 🚀 Future Improvements

- Stripe / Razorpay payment integration
- Product reviews & ratings submitted by users
- Admin dashboard UI for product/order management
- Email confirmation on order placement (Nodemailer)
- Image uploads (Multer + Cloudinary) instead of URLs
- Order status tracking & cancellation
- Unit/integration tests (Jest + Supertest) and CI

---

## 📝 License

Released under the **MIT License** — see [LICENSE](LICENSE).

---

<p align="center">Built with ❤️ by Aishwarya Saksena for the CodeAlpha Internship.</p>
