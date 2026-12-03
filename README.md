# Blueshell E-Commerce

A complete, production-oriented **MERN stack e-commerce** application built with React, Redux Toolkit, Tailwind CSS and Express, backed by MongoDB Atlas.

**Blueshell** is a premium shopping experience with a blue & white design language, featuring product discovery, cart, checkout, orders, reviews, wishlist and a full admin suite.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, JavaScript, Vite, Tailwind CSS, React Router DOM v6, Redux Toolkit, Axios, React Icons |
| Backend | Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs, express-validator, Helmet, CORS, Rate Limit, Multer |
| Payments | Razorpay (online), Cash on Delivery (offline) |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## Features

### Storefront
- Home page with hero banner, categories, featured / trending / new arrivals / offers, reviews, newsletter.
- Products listing with search, category filter, sorting (price asc/desc, rating, newest).
- Product details with gallery, stock indicator, quantity selector, reviews, wishlist.
- Categories, search results, about, contact pages.
- Cart with quantity management, stock validation, persisted to localStorage.
- Checkout with shipping address, COD + Razorpay online payment.
- Order success page.

### Accounts
- Register / login / logout / forgot & reset password / change password.
- JWT auth with protected routes.
- User dashboard, profile, edit profile, change password, my orders, order details, wishlist.

### Admin
- Dashboard: revenue, orders, products, customers, pending/delivered, sales chart, recent orders, top products, low stock.
- Product management: create / edit / delete with image upload.
- Category management.
- Order management: status updates (pending → confirmed → shipped → delivered, cancel).
- Customer management.
- Inventory management.
- Sales reports.

---

## Project Structure

```
blueshell-ecommerce/
├── backend/
│   ├── config/        # DB connection
│   ├── controllers/   # Request handlers
│   ├── middleware/    # Auth, admin, upload, error handling
│   ├── models/        # Mongoose models
│   ├── routes/        # REST routes
│   ├── services/      # Business logic helpers
│   ├── utils/         # Token + async handler
│   ├── uploads/       # Product images
│   ├── scripts/       # Seed data
│   ├── tests/         # API smoke tests
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── images/    # Local product artwork
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/  # Redux Toolkit slices
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── store/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── package.json
├── .gitignore
├── README.md
├── postman/Blueshell.postman_collection.json
└── .env.example
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB)
- Razorpay account (optional, for online payments)

### Backend Setup

```bash
cd backend
cp .env.example .env
# Update MONGO_URI, JWT_SECRET, CLIENT_URL, RAZORPAY_* as needed
npm install
npm run seed        # optional demo data
npm run dev         # http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev         # http://localhost:5173
```

### Environment Variables

Backend `.env`:

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/blueshell
JWT_SECRET=<random_secret>
CLIENT_URL=http://localhost:5173
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

Frontend `.env`:

```
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=
```

### Default Admin Account

```
Email: admin@blueshell.com
Password: Admin@1234
```

---

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login, returns JWT |
| GET | /api/auth/me | Current user |
| POST | /api/auth/logout | Logout |
| POST | /api/auth/forgot-password | Forgot password |
| POST | /api/auth/reset-password | Reset password |
| PUT | /api/auth/change-password | Change password |
| GET | /api/users/profile | Get profile |
| PUT | /api/users/profile | Update profile |
| GET | /api/users | All customers (admin) |
| DELETE | /api/users/:id | Delete user (admin) |
| GET | /api/products | List products (search/filter/sort/pagination) |
| GET | /api/products/:id | Get product |
| POST | /api/products | Create product (admin, multipart image) |
| PUT | /api/products/:id | Update product (admin, multipart image) |
| DELETE | /api/products/:id | Delete product (admin) |
| GET | /api/categories | List categories |
| POST | /api/categories | Create category (admin) |
| PUT | /api/categories/:id | Update category (admin) |
| DELETE | /api/categories/:id | Delete category (admin) |
| GET | /api/cart | Get cart |
| POST | /api/cart | Add to cart |
| PUT | /api/cart/:id | Update cart item quantity |
| DELETE | /api/cart/:id | Remove cart item |
| POST | /api/orders | Create order (COD / online) |
| POST | /api/orders/:id/verify-payment | Verify Razorpay payment |
| POST | /api/orders/:id/cancel | Cancel order |
| GET | /api/orders/my-orders | My orders |
| GET | /api/orders/:id | Order details |
| GET | /api/orders | All orders (admin) |
| PUT | /api/orders/:id/status | Update order status (admin) |
| POST | /api/reviews | Add review |
| GET | /api/reviews/product/:productId | Product reviews |
| GET | /api/wishlist | Get wishlist |
| POST | /api/wishlist | Add to wishlist |
| DELETE | /api/wishlist/:productId | Remove from wishlist |
| GET | /api/admin/stats | Admin dashboard stats |

---

## Testing

Backend API tests use **Jest-style** flow with supertest + in-memory MongoDB (no Atlas required):

```bash
cd backend
npm test
```

> Note: ensure `mongodb-memory-server` can download a MongoDB binary in your environment.

---

## Deployment

### Backend → Render
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`

### Frontend → Vercel
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`

Set backend environment variables in Render and frontend `VITE_API_URL` in Vercel to your deployed backend URL.

---

## Postman

Import `postman/Blueshell.postman_collection.json` into Postman and use the collection to exercise all endpoints.

---

## License

Private / proprietary. All rights reserved.
