# 🛒 Mini Stationery Store — Backend API

A complete Node.js + Express + MongoDB backend for a stationery e-commerce system.

---

## Features

- ✅ JWT Authentication (Register / Login)
- ✅ Product listing with inventory tracking
- ✅ Cart management with quantity validation
- ✅ Atomic stock updates (prevents overselling)
- ✅ Order placement with cart clearing
- ✅ All edge cases handled

---

## Tech Stack

| Layer    | Technology           |
|----------|----------------------|
| Runtime  | Node.js              |
| Framework| Express.js           |
| Database | MongoDB Atlas        |
| ODM      | Mongoose             |
| Auth     | JWT (jsonwebtoken)   |
| Security | bcryptjs             |

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://kanchankumawatthali_db_user:<YOUR_PASSWORD>@cluster0.v5b23eg.mongodb.net/stationery_store?retryWrites=true&w=majority
JWT_SECRET=any_long_random_secret_string
JWT_EXPIRE=7d
```

> Replace `<YOUR_PASSWORD>` with your actual MongoDB Atlas password.

### 3. Seed the Database with Products

```bash
npm run seed
```

This adds 8 stationery products, each with quantity = 3.

### 4. Start the Server

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`

---

## API Reference

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Kanchan",
  "email": "kanchan@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "kanchan@example.com",
  "password": "password123"
}
```

**Response includes a `token` — use it for protected routes:**
```
Authorization: Bearer <token>
```

#### Get My Profile
```http
GET /api/auth/me
Authorization: Bearer <token>
```

---

### Products

#### Get All Products
```http
GET /api/products
```

#### Get Single Product
```http
GET /api/products/:id
```

---

### Cart (All routes require Authorization header)

#### View Cart
```http
GET /api/cart
Authorization: Bearer <token>
```

#### Add to Cart
```http
POST /api/cart/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "<product_id>",
  "quantity": 2
}
```

> ⚠️ Returns error if requested quantity exceeds available stock.

#### Update Cart Item Quantity
```http
PUT /api/cart/:productId
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 1
}
```

#### Remove Item from Cart
```http
DELETE /api/cart/:productId
Authorization: Bearer <token>
```

---

### Orders (All routes require Authorization header)

#### Place Order
```http
POST /api/orders
Authorization: Bearer <token>
```

**What happens:**
1. Cart is validated (not empty)
2. Stock is re-checked for each item
3. Stock is decremented **atomically** using `$gte` + `$inc` (prevents race conditions)
4. Order record is saved to DB
5. Cart is cleared
6. Success response returned

#### Get My Order History
```http
GET /api/orders
Authorization: Bearer <token>
```

---

## Database Collections

```
stationery_store/
├── users       { name, email, password (hashed) }
├── products    { name, price, quantity }
├── carts       { userId, items: [{ productId, quantity }] }
└── orders      { userId, items, totalPrice, status }
```

---

## Key Logic: Preventing Overselling

The atomic stock update in `orderController.js`:

```js
const updated = await Product.findOneAndUpdate(
  { _id: productId, quantity: { $gte: requestedQty } },
  { $inc: { quantity: -requestedQty } },
  { new: true }
);

if (!updated) {
  // Stock ran out — reject order
}
```

This ensures that even if two users order simultaneously, stock never goes negative.

---

## Edge Cases Handled

| Scenario | Behavior |
|---|---|
| Adding more than available stock | ❌ Rejected with clear message |
| Placing order with empty cart | ❌ Rejected: "Cart is empty" |
| Stock changes between cart-add and order | ❌ Caught by atomic update |
| Product out of stock | ❌ Cannot add to cart |
| Two users buying last item simultaneously | ✅ One succeeds, one fails gracefully |
| Stock never goes negative | ✅ Guaranteed by `$gte` condition |

---

## Folder Structure

```
stationery-store/
├── config/
│   └── db.js               MongoDB connection
├── controllers/
│   ├── authController.js   Register, Login, GetMe
│   ├── cartController.js   Cart CRUD + validation
│   ├── orderController.js  Order placement (core logic)
│   └── productController.js Product listing
├── middleware/
│   └── auth.js             JWT verification middleware
├── models/
│   ├── Cart.js
│   ├── Order.js
│   ├── Product.js
│   └── User.js
├── routes/
│   ├── auth.js
│   ├── cart.js
│   ├── orders.js
│   └── products.js
├── utils/
│   └── seed.js             Database seeder
├── .env.example
├── package.json
├── README.md
└── server.js               Entry point
```
