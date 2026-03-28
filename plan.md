# LocalShop MVP — Build Plan
> **Team:** 2 developers | **Target:** 90 minutes | **Stack:** Vanilla HTML/JS + Supabase

---

## Overview

A hyperlocal e-commerce platform where small shops catalog their products and customers in the same neighborhood/city can discover, browse, and order — with COD and delivery partner fulfillment.

**Core loop:**
Admin catalogs shop → Shop goes live → Customer browses (by category or by shop) → Places order (COD) → Delivery partner fulfills → Platform earns commission

**Why Supabase:**
No Express server to write. Supabase auto-generates REST APIs from your schema. Both devs query the same hosted database from day one — no "works on my machine" issues. The Supabase dashboard also doubles as a live admin view so you can see orders appear in real time without building a backend.

---

## Split of Work

| Dev A — Data, Admin & Setup | Dev B — Customer UI & Order Flow |
|---|---|
| Supabase project setup | Homepage + shop cards |
| Schema creation + seed data | Browse + search page |
| Admin: add shop form | Shop page (catalog view) |
| Admin: add product form | Cart (localStorage) |
| Admin: orders table + status update | Checkout form + order placement |
| Share `.env` keys with Dev B | Order success screen |

> Both devs use the same Supabase project. Dev A creates it and shares the keys. No local server needed.

---

## Supabase Setup (Dev A does this in the first 10 min)

### 1. Create project
- Go to [supabase.com](https://supabase.com) → New Project
- Name it `localshop`, pick a region close to you (Mumbai if available)
- Save the database password somewhere

### 2. Run schema in SQL Editor
Go to **SQL Editor** in the Supabase dashboard and run this:

```sql
-- Shops
CREATE TABLE shops (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  owner_name TEXT,
  phone TEXT,
  area TEXT,
  pincode TEXT,
  category TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products
CREATE TABLE products (
  id BIGSERIAL PRIMARY KEY,
  shop_id BIGINT REFERENCES shops(id) NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  image_url TEXT,
  category TEXT,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders
CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  pincode TEXT,
  total_amount NUMERIC NOT NULL,
  payment_method TEXT DEFAULT 'COD',
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order Items
CREATE TABLE order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT REFERENCES orders(id) NOT NULL,
  product_id BIGINT REFERENCES products(id) NOT NULL,
  shop_id BIGINT REFERENCES shops(id) NOT NULL,
  quantity INTEGER NOT NULL,
  price_at_order NUMERIC NOT NULL
);

-- Seed: 1 shop + 3 products for Dev B to build against immediately
INSERT INTO shops (name, owner_name, phone, area, pincode, category)
VALUES ('Raju Electronics', 'Rajesh Kumar', '9876543210', 'Shankar Nagar', '492001', 'electronics');

INSERT INTO products (shop_id, name, description, price, category)
VALUES
  (1, 'USB-C Cable 2m', 'Fast charging, braided', 149, 'electronics'),
  (1, 'Phone Stand', 'Adjustable aluminium stand', 99, 'electronics'),
  (1, 'Screen Protector', 'Tempered glass, 9H hardness', 79, 'electronics');
```

### 3. Disable Row Level Security for MVP
In the SQL Editor, run:

```sql
ALTER TABLE shops DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;
```

### 4. Share keys with Dev B
Go to **Settings → API** and send Dev B:
```
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Both devs include this in every HTML file:
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="../js/supabase.js"></script>
```

`/js/supabase.js` (Dev A creates this, both devs import it):
```js
const SUPABASE_URL = 'https://xxxxxxxxxxxx.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

---

## Timeline (90 Minutes)

### 0–10 min — Setup (Dev A leads)
- [ ] Dev A: Create Supabase project
- [ ] Dev A: Run schema SQL + seed data in SQL Editor
- [ ] Dev A: Disable RLS on all 4 tables
- [ ] Dev A: Create `/js/supabase.js` with project URL and anon key
- [ ] Dev A: **Send Dev B the URL and anon key — they cannot start without this**
- [ ] Dev B: Create folder structure, confirm Supabase client initialises

```
/admin
  index.html         ← dashboard stats
  shops.html         ← add shop form
  products.html      ← add product form
  orders.html        ← orders table + status management + realtime
/customer
  index.html         ← homepage
  browse.html        ← all products + search
  shop.html          ← single shop catalog
  cart.html          ← cart
  checkout.html      ← COD form
  order-success.html ← confirmation
/js
  supabase.js        ← shared Supabase client (Dev A creates, both import)
  cart.js            ← localStorage cart helpers (Dev B creates)
```

---

### 10–40 min — Core Build (parallel)

**Dev A tasks**
- [ ] `admin/shops.html` — form: name, owner name, phone, area, pincode, category dropdown
  ```js
  const { data, error } = await db.from('shops')
    .insert([{ name, owner_name, phone, area, pincode, category }])
    .select().single();
  ```
- [ ] `admin/products.html` — load shops into dropdown, then insert product
  ```js
  const { data: shops } = await db.from('shops').select('id, name').eq('is_active', true);
  // On submit:
  await db.from('products').insert([{ shop_id: +shopId, name, description, price: +price, image_url, category }]);
  ```
- [ ] `admin/index.html` — 3 stat cards: Total Shops, Total Orders, Pending Orders
  ```js
  const [{ count: shopCount }, { count: orderCount }, { count: pendingCount }] = await Promise.all([
    db.from('shops').select('*', { count: 'exact', head: true }),
    db.from('orders').select('*', { count: 'exact', head: true }),
    db.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending')
  ]);
  ```
- [ ] Use forms to add 2 more shops + 3–4 products so Dev B has real data to work with

**Dev B tasks**
- [ ] `js/cart.js` — write all cart helpers (no Supabase needed, pure localStorage):
  ```js
  const getCart = () => JSON.parse(localStorage.getItem('cart') || '[]');
  const saveCart = c => localStorage.setItem('cart', JSON.stringify(c));
  const addToCart = p => {
    const cart = getCart();
    const found = cart.find(i => i.product_id === p.id);
    found ? found.quantity++ : cart.push({ product_id: p.id, shop_id: p.shop_id, name: p.name, price: +p.price, quantity: 1 });
    saveCart(cart); updateCartBadge();
  };
  const removeFromCart = id => { saveCart(getCart().filter(i => i.product_id !== id)); updateCartBadge(); };
  const clearCart = () => { localStorage.removeItem('cart'); updateCartBadge(); };
  const getCartTotal = () => getCart().reduce((s, i) => s + i.price * i.quantity, 0);
  const updateCartBadge = () => {
    const n = getCart().reduce((s, i) => s + i.quantity, 0);
    document.querySelectorAll('.cart-badge').forEach(el => el.textContent = n || '');
  };
  ```
- [ ] `customer/index.html` — fetch shops, render shop cards + category filter tabs
  ```js
  const { data: shops } = await db.from('shops').select('*').eq('is_active', true);
  ```
- [ ] `customer/shop.html` — fetch single shop with its products
  ```js
  const id = new URLSearchParams(location.search).get('id');
  const { data: shop } = await db.from('shops').select('*, products(*)').eq('id', id).single();
  ```
- [ ] `customer/browse.html` — fetch all products with shop name, filter client-side
  ```js
  const { data: products } = await db.from('products').select('*, shops(name, area)').eq('is_available', true);
  ```

---

### 40–65 min — Checkout & Order Flow (parallel)

**Dev A tasks**
- [ ] `admin/orders.html` — fetch orders with nested items + product names:
  ```js
  const { data: orders } = await db
    .from('orders')
    .select('*, order_items(quantity, price_at_order, products(name))')
    .order('created_at', { ascending: false });
  ```
- [ ] Status dropdown — update on change, no page reload:
  ```js
  select.addEventListener('change', async () => {
    await db.from('orders').update({ status: select.value }).eq('id', orderId);
  });
  ```
- [ ] **Realtime** — new orders appear without refresh:
  ```js
  db.channel('orders-channel')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' },
      async payload => {
        const { data } = await db.from('orders')
          .select('*, order_items(quantity, price_at_order, products(name))')
          .eq('id', payload.new.id).single();
        prependOrderRow(data); // add row to top of table
      }
    ).subscribe();
  ```
  > Enable Realtime: Supabase Dashboard → Database → Replication → toggle on `orders` table

**Dev B tasks**
- [ ] `customer/cart.html` — render from `getCart()`, qty stepper (remove at 0), grand total
- [ ] `customer/checkout.html` — form: name, phone, address, pincode + COD badge
- [ ] On submit — insert order then order items:
  ```js
  async function placeOrder() {
    const btn = document.getElementById('submit-btn');
    btn.disabled = true; btn.textContent = 'Placing order...';
    try {
      const { data: order, error } = await db.from('orders').insert([{
        customer_name: nameInput.value.trim(),
        customer_phone: phoneInput.value.trim(),
        delivery_address: addressInput.value.trim(),
        pincode: pincodeInput.value.trim(),
        total_amount: getCartTotal(),
        payment_method: 'COD'
      }]).select().single();

      if (error) throw error;

      await db.from('order_items').insert(
        getCart().map(i => ({
          order_id: order.id,
          product_id: i.product_id,
          shop_id: i.shop_id,
          quantity: i.quantity,
          price_at_order: i.price
        }))
      );

      clearCart();
      location.href = `order-success.html?id=${order.id}`;
    } catch (err) {
      showError('Something went wrong. Try again.');
      btn.disabled = false; btn.textContent = 'Place Order';
    }
  }
  ```
- [ ] `customer/order-success.html` — read order ID from URL, show confirmation

---

### 65–80 min — Live Integration Test
- [ ] Both devs: run the full flow together
- [ ] Dev B places a test order → Dev A watches it appear in `admin/orders.html` via Realtime (no refresh)
- [ ] Fix any Supabase errors: wrong column names, missing `.select()` after `.insert()`, RLS blocking queries
- [ ] Error states: empty cart message, image fallback placeholder, API error on checkout

---

### 80–90 min — Final Check
- [ ] Full end-to-end run: Homepage → shop → add items → checkout → success → admin sees order
- [ ] Demo seed: 3 shops with 4–5 products each via admin forms
- [ ] Prices show as `₹XX` everywhere
- [ ] Cart badge updates correctly on every page

---

## Supabase Query Cheat Sheet

```js
// SELECT all rows
const { data } = await db.from('shops').select('*');

// SELECT with filter
const { data } = await db.from('products').select('*').eq('category', 'grocery').eq('is_available', true);

// SELECT with nested join
const { data } = await db.from('shops').select('*, products(*)').eq('id', shopId).single();

// SELECT with join across tables
const { data } = await db.from('products').select('*, shops(name, area)');

// INSERT and return new row  ← always chain .select() or id will be undefined
const { data, error } = await db.from('shops').insert([{ name, area }]).select().single();

// UPDATE
await db.from('orders').update({ status: 'confirmed' }).eq('id', orderId);

// COUNT
const { count } = await db.from('orders').select('*', { count: 'exact', head: true });

// ORDER + LIMIT
const { data } = await db.from('orders').select('*').order('created_at', { ascending: false }).limit(50);

// Realtime subscription
db.channel('my-channel')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, payload => {
    console.log('New order:', payload.new);
  }).subscribe();
```

---

## Pages Checklist

### Customer-facing
- [ ] `/customer/index.html` — Homepage: category tabs + shop grid
- [ ] `/customer/browse.html` — All products: search + category filter
- [ ] `/customer/shop.html?id=X` — Single shop: info + product catalog
- [ ] `/customer/cart.html` — Cart: item list, qty control, total
- [ ] `/customer/checkout.html` — COD form
- [ ] `/customer/order-success.html?id=X` — Order confirmation

### Admin
- [ ] `/admin/index.html` — Dashboard: shops count, orders today, pending count
- [ ] `/admin/shops.html` — Add shop form
- [ ] `/admin/products.html` — Add product form (shop dropdown)
- [ ] `/admin/orders.html` — Orders table: live Realtime + status dropdown

---

## MVP Constraints (intentional cuts for 90 min)

These are NOT in scope — note for v2:

- No user accounts / login (customer or shop owner)
- No payment gateway (COD only)
- No shop owner self-serve portal
- No image upload (use image URLs only)
- No delivery partner integration (manual dispatch)
- No commission calculation (data captured in `order_items`, report later)
- No SMS/email notifications
- No map or location features
- RLS is disabled — add proper auth + policies before going public

---

## What "Done" Looks Like

At 90 minutes, demo this exact sequence:

1. Open `/admin/shops.html` → add "Raju Electronics, Shankar Nagar"
2. Open `/admin/products.html` → add 3 products to that shop
3. Open `/customer/index.html` → find the shop → open its catalog
4. Add 2 products to cart → fill checkout form → place COD order
5. Open `/admin/orders.html` → see the order appear live (no refresh) → change status to Confirmed

If that loop works, the MVP is done.

---

## Post-MVP Priorities (v2)

1. Enable Supabase Auth — shop owner login + self-serve catalog management
2. Add RLS policies to lock data per shop owner
3. Razorpay / UPI payment gateway
4. Delivery partner assignment (manual first, then API)
5. Commission report — query `order_items` grouped by `shop_id`
6. Customer order history — phone-number lookup, no login needed
7. SMS confirmation via Fast2SMS or Twilio

---

---

# Dev A — Personal Runbook
> **Your domain:** Supabase setup, schema, admin panel
> **You are the foundation.** Get the DB live and keys to Dev B within 10 minutes. Everything else follows.

---

## Your Role in One Line
Schema up → seed data in → keys with Dev B → admin panel functional. That's your 90 minutes.

---

## Files You Own

```
/admin
  index.html     ← stats dashboard
  shops.html     ← add shop form
  products.html  ← add product form
  orders.html    ← orders table + realtime + status dropdown
/js
  supabase.js    ← shared client init (you create, both devs import)
```

---

## 90-Minute Checklist

### 0–10 min — Supabase project + schema
- [ ] Create project at supabase.com → name: `localshop`, region: Mumbai
- [ ] SQL Editor → run full schema + seed INSERT statements
- [ ] SQL Editor → run all 4 `DISABLE ROW LEVEL SECURITY` statements
- [ ] Verify seed data: Table Editor → `products` should show 3 rows
- [ ] Settings → API → copy Project URL + anon public key
- [ ] Create `/js/supabase.js` with those values
- [ ] **Send Dev B the URL and anon key right now**

### 10–40 min — Admin forms

**`admin/shops.html`**
- [ ] Fields: Shop Name, Owner Name, Phone, Area, Pincode, Category (select: Grocery / Electronics / Clothing / Pharmacy / Food)
- [ ] On submit:
  ```js
  const { data, error } = await db.from('shops')
    .insert([{ name, owner_name, phone, area, pincode, category }])
    .select().single();
  if (error) { showError(error.message); return; }
  showSuccess(`Added! Shop ID: ${data.id}`);
  form.reset();
  ```

**`admin/products.html`**
- [ ] On page load: populate `<select>` with shop names
  ```js
  const { data: shops } = await db.from('shops').select('id, name').eq('is_active', true).order('name');
  shops.forEach(s => shopSelect.innerHTML += `<option value="${s.id}">${s.name}</option>`);
  ```
- [ ] Fields: Shop (dropdown), Name, Description, Price, Image URL, Category
- [ ] On submit:
  ```js
  await db.from('products')
    .insert([{ shop_id: +shopIdSelect.value, name, description, price: +price, image_url, category }]);
  ```
- [ ] Add 2 more shops + 3–4 products each so Dev B has real data

**`admin/index.html`**
- [ ] Three stat cards using `Promise.all`:
  ```js
  const [{ count: shops }, { count: orders }, { count: pending }] = await Promise.all([
    db.from('shops').select('*', { count: 'exact', head: true }),
    db.from('orders').select('*', { count: 'exact', head: true }),
    db.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending')
  ]);
  ```

### 40–65 min — Orders table + Realtime

**Enable Realtime first:** Supabase Dashboard → Database → Replication → toggle on the `orders` table

**`admin/orders.html`**
- [ ] Fetch orders with nested items:
  ```js
  async function loadOrders() {
    const { data } = await db.from('orders')
      .select('*, order_items(quantity, price_at_order, products(name))')
      .order('created_at', { ascending: false });
    data.forEach(o => appendOrderRow(o));
  }
  ```
- [ ] Table columns: Order ID | Customer | Phone | Address | Items | ₹ Total | Status | Time
- [ ] Items cell: `order.order_items.map(i => `${i.quantity}× ${i.products.name}`).join(', ')`
- [ ] Status cell: `<select>` that PATCHes on change:
  ```js
  select.addEventListener('change', async () => {
    await db.from('orders').update({ status: select.value }).eq('id', orderId);
  });
  ```
- [ ] Realtime — prepend new rows without refresh:
  ```js
  db.channel('orders-live')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' },
      async ({ new: newOrder }) => {
        const { data } = await db.from('orders')
          .select('*, order_items(quantity, price_at_order, products(name))')
          .eq('id', newOrder.id).single();
        prependOrderRow(data);
      }
    ).subscribe();
  ```

### 65–80 min — Watch Dev B's integration test
- [ ] Keep `admin/orders.html` open while Dev B places a test order
- [ ] Confirm order appears live via Realtime
- [ ] If queries return empty arrays, RLS is likely re-enabled — re-run the DISABLE statements
- [ ] Verify `order_items` rows are being inserted (check Table Editor)

### 80–90 min — Demo seed
- [ ] Add 2 more shops with 4–5 products each via your admin forms
- [ ] Place a final test order with Dev B to confirm everything is stable

---

## Common Errors + Fixes

| Error | Cause | Fix |
|---|---|---|
| Insert returns `data: null` | Forgot `.select()` after `.insert()` | Chain `.select().single()` |
| Queries return `[]` silently | RLS is active | Re-run `DISABLE ROW LEVEL SECURITY` |
| `price: "149"` (string) | Supabase NUMERIC → JS string | Cast: `price: +price` |
| Realtime not firing | Table not enabled for replication | Dashboard → Database → Replication → toggle `orders` |
| CORS error | Using wrong URL | Use the full `https://xxx.supabase.co` URL, not localhost |

---

## Sync Points with Dev B

| Time | What to do |
|------|---|
| ~8 min | Send URL + anon key + confirm seed data is in |
| ~25 min | Tell Dev B: "3 shops and 10 products in — switch off dummy data" |
| ~60 min | Open `admin/orders.html` → Dev B places test order → both verify it appears |

---

---

# Dev B — Personal Runbook
> **Your domain:** Everything the customer sees — homepage, shop page, browse, cart, checkout, order success
> **You own the experience.** Build with dummy data until Dev A sends keys, then swap in Supabase queries.

---

## Your Role in One Line
Customer finds a shop → adds products → places a COD order → sees confirmation. That whole journey is yours.

---

## Files You Own

```
/customer
  index.html          ← homepage
  browse.html         ← all products + search
  shop.html           ← single shop catalog
  cart.html           ← cart
  checkout.html       ← COD form
  order-success.html  ← confirmation
/js
  cart.js             ← localStorage cart helpers (you write this)
```

---

## 90-Minute Checklist

### 0–10 min — Build while Dev A sets up Supabase
- [ ] Create `/js/cart.js` immediately — pure JS, no Supabase needed:
  ```js
  const getCart = () => JSON.parse(localStorage.getItem('cart') || '[]');
  const saveCart = c => localStorage.setItem('cart', JSON.stringify(c));
  const addToCart = p => {
    const cart = getCart();
    const found = cart.find(i => i.product_id === p.id);
    found ? found.quantity++ : cart.push({ product_id: p.id, shop_id: p.shop_id, name: p.name, price: +p.price, quantity: 1 });
    saveCart(cart); updateCartBadge();
  };
  const removeFromCart = id => { saveCart(getCart().filter(i => i.product_id !== id)); updateCartBadge(); };
  const clearCart = () => { localStorage.removeItem('cart'); updateCartBadge(); };
  const getCartTotal = () => getCart().reduce((s, i) => s + i.price * i.quantity, 0);
  const updateCartBadge = () => {
    const n = getCart().reduce((s, i) => s + i.quantity, 0);
    document.querySelectorAll('.cart-badge').forEach(el => el.textContent = n || '');
  };
  ```
- [ ] Start `customer/index.html` with hardcoded dummy shops (see below)
- [ ] Wait for Dev A to send keys, then create `/js/supabase.js`

Every page needs these includes:
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="../js/supabase.js"></script>
<script src="../js/cart.js"></script>
```
Call `updateCartBadge()` on every `DOMContentLoaded`.

### 10–40 min — Customer UI pages

**`customer/index.html` — Homepage**
- [ ] Category tabs: All | Grocery | Electronics | Clothing | Pharmacy | Food
- [ ] Fetch + render shop cards:
  ```js
  const { data: shops } = await db.from('shops').select('*').eq('is_active', true);
  ```
- [ ] Each card: shop name, area, category badge, "View Shop →" link to `shop.html?id=${shop.id}`
- [ ] Tab click: filter already-fetched `shops` array client-side, re-render — no new fetch

**`customer/shop.html` — Single shop**
- [ ] Read ID: `const id = new URLSearchParams(location.search).get('id')`
- [ ] Fetch shop + products:
  ```js
  const { data: shop } = await db.from('shops')
    .select('*, products(*)')
    .eq('id', id).single();
  ```
- [ ] Shop name + area at top, product grid below
- [ ] Product card: image (grey `<div>` placeholder if no `image_url`), name, `₹${price}`, "Add to Cart" button
- [ ] "Add to Cart" → `addToCart(product)` → button briefly shows "Added ✓"

**`customer/browse.html` — All products**
- [ ] Fetch all products with shop name:
  ```js
  const { data: products } = await db.from('products')
    .select('*, shops(name, area)')
    .eq('is_available', true);
  ```
- [ ] Search input: filter `products` array in real time on `oninput` — match against `product.name`
- [ ] Category tabs: filter same array
- [ ] Show `₹${product.price}` and "From: ${product.shops.name}" on each card

### 40–65 min — Cart, Checkout, Success

**`customer/cart.html`**
- [ ] Render from `getCart()` on page load
- [ ] Each row: name | `−` qty `+` | `₹price` | line total | `✕` remove
- [ ] `−` at qty 1 should remove the item entirely
- [ ] Grand total: `₹${getCartTotal().toFixed(2)}`
- [ ] "Proceed to Checkout →" → `checkout.html`
- [ ] If cart is empty: "Your cart is empty" + "Browse products →"

**`customer/checkout.html`**
- [ ] Order summary at top: X items, ₹XX total
- [ ] Fields: Full Name, Phone (validate 10 digits), Delivery Address, Pincode
- [ ] "Cash on Delivery" badge — prominent, not hidden
- [ ] On submit:
  ```js
  async function placeOrder() {
    if (!/^\d{10}$/.test(phoneInput.value)) { showError('Enter a valid 10-digit phone number'); return; }
    const btn = document.getElementById('submit-btn');
    btn.disabled = true; btn.textContent = 'Placing order...';
    try {
      const { data: order, error } = await db.from('orders').insert([{
        customer_name: nameInput.value.trim(),
        customer_phone: phoneInput.value.trim(),
        delivery_address: addressInput.value.trim(),
        pincode: pincodeInput.value.trim(),
        total_amount: getCartTotal(),
        payment_method: 'COD'
      }]).select().single();

      if (error) throw error;

      await db.from('order_items').insert(
        getCart().map(i => ({
          order_id: order.id,
          product_id: i.product_id,
          shop_id: i.shop_id,
          quantity: i.quantity,
          price_at_order: i.price
        }))
      );

      clearCart();
      location.href = `order-success.html?id=${order.id}`;
    } catch (err) {
      showError('Something went wrong. Please try again.');
      btn.disabled = false; btn.textContent = 'Place Order';
    }
  }
  ```

**`customer/order-success.html`**
- [ ] Read order ID: `new URLSearchParams(location.search).get('id')`
- [ ] Show: ✓, "Order #XX placed!", "We'll call you to confirm delivery."
- [ ] "Back to Home" link
- [ ] Do NOT call `clearCart()` here — it was already called in checkout on success

### 65–80 min — Integration test + polish
- [ ] Run full flow with Dev A watching `admin/orders.html` — place an order, confirm it appears live
- [ ] Image fallback:
  ```html
  <img src="${p.image_url || ''}"
       onerror="this.style.display='none'; this.nextElementSibling.style.display='block'">
  <div class="img-placeholder" style="display:none; width:100%; height:160px; background:#eee;"></div>
  ```
- [ ] API error handling: wrap all `db.from(...)` calls in try/catch on checkout page at minimum

### 80–90 min — Final check
- [ ] Cart badge updates correctly on every page after add/remove
- [ ] All prices show as `₹XX` not raw numbers
- [ ] Category filters work on both homepage and browse
- [ ] Order ID on success screen matches what Dev A sees in admin

---

## Dummy Data (use before Dev A sends keys)

```js
const DUMMY_SHOPS = [
  { id: 1, name: "Raju Electronics", area: "Shankar Nagar", category: "electronics" },
  { id: 2, name: "Fresh Basket", area: "Telibandha", category: "grocery" },
  { id: 3, name: "Style Hub", area: "Pandri", category: "clothing" },
];

// Note: shops: { name } matches the Supabase join shape exactly
const DUMMY_PRODUCTS = [
  { id: 1, shop_id: 1, shops: { name: "Raju Electronics" }, name: "USB-C Cable 2m", price: 149, category: "electronics", image_url: "" },
  { id: 2, shop_id: 1, shops: { name: "Raju Electronics" }, name: "Phone Stand", price: 99, category: "electronics", image_url: "" },
  { id: 3, shop_id: 2, shops: { name: "Fresh Basket" }, name: "Toor Dal 1kg", price: 120, category: "grocery", image_url: "" },
  { id: 4, shop_id: 2, shops: { name: "Fresh Basket" }, name: "Basmati Rice 5kg", price: 340, category: "grocery", image_url: "" },
];
```

Swap these for real Supabase queries once Dev A confirms the project is live.

---

## Watch Out For

- **`+p.price` when adding to cart** — Supabase NUMERIC comes back as a string in JS. Cast it: `price: +p.price`
- **`clearCart()` in checkout, not on success page** — call it only after the Supabase insert succeeds, right before the redirect
- **`price_at_order` from cart** — always use `i.price` stored in the cart, never refetch. Prices could change between add and checkout
- **Missing `.select()` after `.insert()`** — if `order.id` is undefined, you forgot to chain `.select().single()`. Dev A has the same gotcha
- **Phone validation before submit** — `/^\d{10}$/.test(phone)` before calling `placeOrder()`

---

## Sync Points with Dev A

| Time | What to listen for |
|------|----|
| ~8–10 min | Dev A sends URL + anon key → create `supabase.js`, switch off dummy data |
| ~25 min | "More shops and products are in" → verify on your browse page |
| ~60 min | Sit together — place a test order, confirm it appears in Dev A's admin panel live |
