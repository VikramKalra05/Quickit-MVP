# LocalShop MVP — Build Plan
> **Team:** 2 developers | **Target:** 90 minutes | **Stack:** Your choice (suggested: Next.js + Node/Express + SQLite)

---

## Overview

A hyperlocal e-commerce platform where small shops catalog their products and customers in the same neighborhood/city can discover, browse, and order — with COD and delivery partner fulfillment.

**Core loop:**  
Admin catalogs shop → Shop goes live → Customer browses (by category or by shop) → Places order (COD) → Delivery partner fulfills → Platform earns commission

---

## Split of Work

| Dev A — Shop & Admin Side | Dev B — Customer & Order Side |
|---|---|
| Shop onboarding form | Homepage + product listing |
| Admin panel (add shop, add products) | Shop page (catalog view) |
| Product catalog CRUD | Search + category filter |
| Data models + DB setup | Cart + checkout (COD) |
| API: shops, products | API: orders, cart |

> Both devs share the same DB and API base. Dev A sets up the project skeleton in the first 10 minutes.

---

## Timeline (90 Minutes)

### 0–10 min — Setup (Dev A leads, Dev B joins)
- [ ] Init project repo (Next.js or plain HTML + Express)
- [ ] Create SQLite DB with schema (see below)
- [ ] Agree on API base URL and port
- [ ] Folder structure: `/admin`, `/shop`, `/api`, `/customer`

---

### 10–40 min — Core Build (parallel)

**Dev A tasks**
- [ ] DB schema + seed 1 test shop with 3–5 products
- [ ] Admin form: Add Shop (name, area/pincode, phone, category)
- [ ] Admin form: Add Product (shop_id, name, price, description, image_url, category)
- [ ] API routes:
  - `GET /api/shops` — list all shops
  - `GET /api/shops/:id` — single shop with products
  - `GET /api/products` — all products (filterable by category)
  - `POST /api/admin/shop` — create shop
  - `POST /api/admin/product` — create product

**Dev B tasks**
- [ ] Homepage: show featured shops + category filter tabs
- [ ] Shop page (`/shop/:id`): show shop info + all its products as cards
- [ ] Product card component: name, price, image, "Add to Cart" button
- [ ] Category browse page: filter products across all shops
- [ ] Cart state (local/session storage is fine for MVP)

---

### 40–65 min — Checkout & Order Flow (parallel)

**Dev A tasks**
- [ ] DB table: `orders` and `order_items` (see schema)
- [ ] API routes:
  - `POST /api/orders` — create order (COD, save customer details + items)
  - `GET /api/admin/orders` — list all orders for admin
  - `PATCH /api/admin/orders/:id/status` — update order status
- [ ] Admin orders view: table of orders with status dropdown (Pending → Confirmed → Out for Delivery → Delivered)

**Dev B tasks**
- [ ] Cart page: list items, quantities, total
- [ ] Checkout form: customer name, phone, delivery address, pincode
- [ ] Order placed confirmation screen (show order ID)
- [ ] Search bar: filter products by name across all shops

---

### 65–80 min — Connect & Polish

- [ ] Wire Dev A's APIs into Dev B's frontend pages
- [ ] Test full flow: Admin adds shop → adds products → customer finds it → places order → admin sees it
- [ ] Fix any broken API calls or missing data
- [ ] Basic error states: empty cart, shop not found

---

### 80–90 min — Final Check

- [ ] Run through the full user journey once end-to-end
- [ ] Seed 2–3 shops with products for demo
- [ ] Confirm order shows up in admin panel
- [ ] Note any bugs for post-MVP fixes

---

## Database Schema

```sql
-- Shops
CREATE TABLE shops (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  owner_name TEXT,
  phone TEXT,
  area TEXT,
  pincode TEXT,
  category TEXT,  -- e.g. grocery, electronics, clothing
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Products
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  image_url TEXT,
  category TEXT,
  is_available INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Orders
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  pincode TEXT,
  total_amount REAL NOT NULL,
  payment_method TEXT DEFAULT 'COD',
  status TEXT DEFAULT 'pending',
  -- status values: pending | confirmed | out_for_delivery | delivered | cancelled
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Order Items
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  shop_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  price_at_order REAL NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
```

---

## Pages Checklist

### Customer-facing
- [ ] `/` — Homepage: shop categories + featured shops
- [ ] `/browse` — All products with category filter + search
- [ ] `/shop/:id` — Shop page: info + full product catalog
- [ ] `/cart` — Cart with item list and total
- [ ] `/checkout` — COD form
- [ ] `/order-success` — Confirmation with order ID

### Admin
- [ ] `/admin` — Dashboard: quick stats (shops count, orders today)
- [ ] `/admin/shops/new` — Add shop form
- [ ] `/admin/products/new` — Add product form (select shop from dropdown)
- [ ] `/admin/orders` — Orders table with status management

---

## MVP Constraints (intentional cuts for 90 min)

These are NOT in scope for today — note them for v2:

- No user accounts / login (customer or shop owner)
- No payment gateway (COD only)
- No shop owner self-serve portal
- No image upload (use image URLs for now)
- No delivery partner integration (manual dispatch)
- No real commission tracking (record exists in orders table, calculate later)
- No SMS/email notifications
- No map/location features

---

## What "Done" Looks Like

At 90 minutes, you should be able to demo this exact sequence:

1. Open `/admin` → add a new shop "Raju Electronics, Shankar Nagar"
2. Add 3 products to that shop with prices
3. Open `/` as a customer → find the shop
4. Add 2 products to cart → fill checkout form → place order (COD)
5. Open `/admin/orders` → see the order → change status to Confirmed

If that loop works, the MVP is done.

---

## Post-MVP Priorities (v2)

1. Shop owner login + self-serve catalog management
2. Razorpay / UPI payment gateway
3. Delivery partner assignment (manual first, then API)
4. Commission tracking per order
5. Customer order history (phone-based lookup, no login needed)
6. SMS confirmation via Twilio / Fast2SMS

---

---

# Dev A — Personal Runbook
> Your job: data layer, APIs, and the admin panel. You are the foundation. Dev B builds on top of what you expose.

## Your Mindset
Ship working APIs first. UI is secondary. If Dev B can hit your endpoints and get real data, the project moves. Don't polish the admin panel — make it functional.

---

## Your 90-Minute Checklist

### 0–10 min — Project skeleton
- [ ] Init repo, install dependencies (Express + better-sqlite3 or equivalent)
- [ ] Create `db.js` — connect to SQLite, run `CREATE TABLE` statements
- [ ] Create `seed.js` — insert 1 shop + 3 products so Dev B has data immediately
- [ ] Set up Express server on port 3001 (or agreed port), confirm it starts
- [ ] Ping Dev B: "DB is up, seed data is in, base URL is `http://localhost:3001`"

### 10–40 min — Shops & Products APIs
- [ ] `GET /api/shops` → returns array of all active shops
- [ ] `GET /api/shops/:id` → returns shop object + `products` array nested inside
- [ ] `GET /api/products` → returns all products, supports `?category=electronics` query param
- [ ] `POST /api/admin/shop` → accepts `{ name, owner_name, phone, area, pincode, category }`, inserts, returns new shop
- [ ] `POST /api/admin/product` → accepts `{ shop_id, name, description, price, image_url, category }`, inserts, returns new product
- [ ] Test all 5 routes with curl or Postman before moving on
- [ ] Build admin form UI: two simple HTML forms (Add Shop, Add Product) that POST to your own endpoints

### 40–65 min — Orders API + Admin orders view
- [ ] `POST /api/orders` → accepts `{ customer_name, customer_phone, delivery_address, pincode, items: [{ product_id, shop_id, quantity, price_at_order }] }`, inserts into `orders` + `order_items`, returns `{ order_id }`
- [ ] `GET /api/admin/orders` → returns all orders with items joined (so admin sees product names, not just IDs)
- [ ] `PATCH /api/admin/orders/:id/status` → accepts `{ status }`, updates order row, returns updated order
- [ ] Admin orders page: table with columns — Order ID, Customer, Phone, Address, Total, Status (dropdown), Time
- [ ] Status dropdown should PATCH immediately on change (no save button needed)

### 65–80 min — Integration support
- [ ] Help Dev B wire their checkout form to `POST /api/orders`
- [ ] Confirm your API responses match what Dev B expects (check field names together)
- [ ] Add CORS headers if running on separate ports: `res.header('Access-Control-Allow-Origin', '*')`
- [ ] Fix any 500s or missing fields Dev B hits

### 80–90 min — Final check
- [ ] Manually add a shop + products via your admin form
- [ ] Confirm that order appears in `/api/admin/orders` after Dev B places a test order
- [ ] Seed 2 more shops for the demo

---

## Your API Contract (share this with Dev B)

```
Base URL: http://localhost:3001

GET    /api/shops               → [{ id, name, area, category, ... }]
GET    /api/shops/:id           → { id, name, ..., products: [...] }
GET    /api/products            → [{ id, shop_id, name, price, category, ... }]
POST   /api/admin/shop          → { id, name, ... }
POST   /api/admin/product       → { id, shop_id, name, price, ... }
POST   /api/orders              → { order_id }
GET    /api/admin/orders        → [{ id, customer_name, status, items: [...] }]
PATCH  /api/admin/orders/:id/status → { id, status }
```

**Send this to Dev B as soon as `/api/shops` and `/api/products` are working** (around 25 min mark) so they can stop using hardcoded dummy data.

---

## Watch Out For
- `better-sqlite3` is synchronous — no `async/await` needed for DB calls, don't overcomplicate it
- Always return JSON with `res.json(...)`, never `res.send(string)`
- `price_at_order` must be saved at time of order — never recalculate from current product price later
- Don't forget `shop_id` in `order_items` — needed for future per-shop commission reports

---

---

# Dev B — Personal Runbook
> Your job: everything the customer sees and touches. You own the experience. Dev A feeds you data — you make it feel like a real product.

## Your Mindset
Build with dummy/hardcoded data first so you're never blocked waiting for Dev A's APIs. Swap in real API calls once Dev A signals they're ready (~25 min mark). Ship a flow that feels real to a customer.

---

## Your 90-Minute Checklist

### 0–10 min — Join setup
- [ ] Pull the repo once Dev A has init'd it
- [ ] Confirm you can start the project locally
- [ ] Start building your UI files in `/customer` — you don't need the DB yet

### 10–40 min — Customer UI (use hardcoded data to start)
- [ ] **Homepage `/`**: grid of shop cards (name, area, category badge). Add a row of category filter tabs at top (All / Grocery / Electronics / Clothing / etc.)
- [ ] **Shop page `/shop/:id`**: shop name + area at top, then a grid of product cards below. Each card: image (or placeholder), product name, price, "Add to Cart" button
- [ ] **Browse page `/browse`**: flat list of all products across all shops, with category filter and a search input that filters by product name in real time (client-side filter is fine)
- [ ] **Cart state**: store cart as array in `localStorage` — `[{ product_id, shop_id, name, price, quantity }]`. Expose `addToCart(product)` and `getCart()` as simple JS functions
- [ ] Once Dev A signals APIs are ready: replace hardcoded arrays with `fetch('/api/shops')` and `fetch('/api/products')`

### 40–65 min — Cart & Checkout
- [ ] **Cart page `/cart`**: list each item (name, qty, price × qty), subtotal per item, grand total at bottom, "Proceed to Checkout" button. Allow quantity change and item removal
- [ ] **Checkout page `/checkout`**: form fields — Full Name, Phone Number, Delivery Address, Pincode. One "Place Order (Pay on Delivery)" button
- [ ] On submit: POST to `http://localhost:3001/api/orders` with cart contents + form data
- [ ] **Order success page `/order-success`**: show "Order placed! Your order ID is #XXXX. We'll call you to confirm." Clear cart after redirect
- [ ] **Search**: wire the search input on `/browse` to filter `products` array by name (no API call needed — filter client-side from already-fetched list)

### 65–80 min — Integration & error states
- [ ] Sync with Dev A — confirm the POST body for `/api/orders` matches what they expect
- [ ] Handle empty cart: show "Your cart is empty" with a link back to `/browse`
- [ ] Handle fetch errors: if API is down, show a simple "Something went wrong, try again"
- [ ] Make sure product cards across all pages pull `image_url` from API — use a grey placeholder div if URL is empty

### 80–90 min — Final check
- [ ] Do one full run: land on homepage → find a shop → add 2 items → checkout → see success screen
- [ ] Confirm order ID on success screen matches what's in Dev A's admin panel
- [ ] Quick visual pass: are prices formatted as `₹XX`? Is the cart count visible somewhere?

---

## Dummy Data to Use Until APIs Are Ready

```js
const DUMMY_SHOPS = [
  { id: 1, name: "Raju Electronics", area: "Shankar Nagar", category: "electronics" },
  { id: 2, name: "Fresh Basket", area: "Telibandha", category: "grocery" },
];

const DUMMY_PRODUCTS = [
  { id: 1, shop_id: 1, name: "USB-C Cable", price: 149, category: "electronics", image_url: "" },
  { id: 2, shop_id: 1, name: "Phone Stand", price: 99, category: "electronics", image_url: "" },
  { id: 3, shop_id: 2, name: "Toor Dal 1kg", price: 120, category: "grocery", image_url: "" },
];
```

Replace these with API calls once Dev A confirms endpoints are live.

---

## Order POST Body Format (confirm with Dev A)

```js
fetch('http://localhost:3001/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customer_name: "Priya Sharma",
    customer_phone: "9876543210",
    delivery_address: "12, Civil Lines",
    pincode: "492001",
    items: [
      { product_id: 1, shop_id: 1, quantity: 2, price_at_order: 149 },
      { product_id: 3, shop_id: 2, quantity: 1, price_at_order: 120 }
    ]
  })
})
```

---

## Watch Out For
- Always send `price_at_order` from the cart (what the customer saw), not fetched fresh — Dev A needs it
- `localStorage` cart should be cleared after successful order, not before
- Format all prices as `₹${price}` — consistent across all pages
- The "Add to Cart" button should work even before you have API data (just push to the local cart array)
