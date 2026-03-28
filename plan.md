# LocalShop MVP — Build Plan
> **Team:** 2 developers | **Target:** 90 minutes
> **Stack:** Next.js (App Router) · Supabase (Postgres + Realtime) · Tailwind CSS · Vercel

---

## Overview

A hyperlocal e-commerce platform where small shops catalog their products and customers in the same neighborhood/city can discover, browse, and order — with COD and delivery partner fulfillment.

**Core loop:**
Admin catalogs shop → Shop goes live → Customer browses (by category or by shop) → Places order (COD) → Delivery partner fulfills → Platform earns commission

---

## Project Setup (first 10 min, Dev A leads)

### 1. Bootstrap Next.js project
```bash
npx create-next-app@latest localshop \
  --typescript \
  --tailwind \
  --app \
  --no-src-dir \
  --import-alias "@/*"
cd localshop
npm install @supabase/supabase-js
```

### 2. Supabase project
- Go to [supabase.com](https://supabase.com) → New Project → name: `localshop`, region: Mumbai
- SQL Editor → run schema (see below)
- SQL Editor → run RLS disable block
- Settings → API → copy Project URL + anon key

### 3. Environment variables
Create `.env.local` at project root:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Supabase client utility
Create `lib/supabase.ts`:
```ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
```

### 5. Vercel deployment
- Push repo to GitHub
- Import project at [vercel.com](https://vercel.com)
- Add the two `NEXT_PUBLIC_*` env vars in Vercel project settings
- Every `git push` auto-deploys — both devs get a live URL from minute one

### 6. Share with Dev B
Send Dev B: filled `.env.local` values + confirm `npm run dev` starts clean

---

## Supabase Schema

Run this in the SQL Editor:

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

-- Seed data so Dev B has something to render immediately
INSERT INTO shops (name, owner_name, phone, area, pincode, category)
VALUES
  ('Raju Electronics', 'Rajesh Kumar', '9876543210', 'Shankar Nagar', '492001', 'electronics'),
  ('Fresh Basket', 'Sunita Verma', '9123456789', 'Telibandha', '492001', 'grocery'),
  ('Style Hub', 'Aarti Singh', '9988776655', 'Pandri', '492004', 'clothing');

INSERT INTO products (shop_id, name, description, price, category)
VALUES
  (1, 'USB-C Cable 2m', 'Fast charging, braided', 149, 'electronics'),
  (1, 'Phone Stand', 'Adjustable aluminium stand', 99, 'electronics'),
  (1, 'Screen Protector', 'Tempered glass, 9H hardness', 79, 'electronics'),
  (2, 'Toor Dal 1kg', 'Premium quality', 120, 'grocery'),
  (2, 'Basmati Rice 5kg', 'Extra long grain', 340, 'grocery'),
  (3, 'Cotton Kurti', 'Block print, size M/L/XL', 450, 'clothing');
```

Disable RLS for MVP:
```sql
ALTER TABLE shops DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;
```

Enable Realtime: Dashboard → Database → Replication → toggle on `orders` table

---

## Folder Structure

```
app/
  layout.tsx              ← root layout, Tailwind base, cart provider
  page.tsx                ← homepage (Dev B)
  browse/
    page.tsx              ← all products + search (Dev B)
  shop/
    [id]/
      page.tsx            ← single shop catalog (Dev B)
  cart/
    page.tsx              ← cart page (Dev B)
  checkout/
    page.tsx              ← COD form (Dev B)
  order-success/
    page.tsx              ← confirmation (Dev B)
  admin/
    page.tsx              ← dashboard stats (Dev A)
    shops/
      page.tsx            ← add shop form (Dev A)
    products/
      page.tsx            ← add product form (Dev A)
    orders/
      page.tsx            ← orders table + realtime (Dev A)

components/
  ShopCard.tsx            ← (Dev B)
  ProductCard.tsx         ← (Dev B)
  CategoryTabs.tsx        ← (Dev B)
  CartProvider.tsx        ← context + localStorage (Dev B)
  AdminOrderRow.tsx       ← (Dev A)

lib/
  supabase.ts             ← client (Dev A creates, both import)
  types.ts                ← shared TypeScript types (Dev A creates)
```

---

## Shared Types (`lib/types.ts`) — Dev A creates this

```ts
export type Shop = {
  id: number
  name: string
  owner_name: string | null
  phone: string | null
  area: string | null
  pincode: string | null
  category: string | null
  is_active: boolean
  created_at: string
}

export type Product = {
  id: number
  shop_id: number
  name: string
  description: string | null
  price: number
  image_url: string | null
  category: string | null
  is_available: boolean
  shops?: { name: string; area: string | null }
}

export type Order = {
  id: number
  customer_name: string
  customer_phone: string
  delivery_address: string
  pincode: string | null
  total_amount: number
  payment_method: string
  status: string
  created_at: string
  order_items?: OrderItem[]
}

export type OrderItem = {
  id: number
  order_id: number
  product_id: number
  shop_id: number
  quantity: number
  price_at_order: number
  products?: { name: string }
}

export type CartItem = {
  product_id: number
  shop_id: number
  name: string
  price: number
  quantity: number
}
```

---

## Split of Work

| Dev A — Data, Admin & Setup | Dev B — Customer UI & Cart |
|---|---|
| Next.js project init + Supabase setup | `CartProvider` + localStorage cart logic |
| Schema SQL + seed data + `.env.local` | `/` homepage |
| `lib/supabase.ts` + `lib/types.ts` | `/browse` page |
| `/admin` dashboard stats | `/shop/[id]` page |
| `/admin/shops` add form | `/cart` page |
| `/admin/products` add form | `/checkout` page |
| `/admin/orders` table + Realtime | `/order-success` page |
| Vercel project setup | `ShopCard`, `ProductCard`, `CategoryTabs` components |

> Dev A sets up the project and shares `.env.local` within 10 minutes. Dev B uses dummy data until Supabase is confirmed live.

---

## Timeline (90 Minutes)

### 0–10 min — Setup (Dev A leads, Dev B pulls)
- [ ] Dev A: run `create-next-app` + install deps
- [ ] Dev A: create Supabase project, run schema SQL, disable RLS, enable Realtime on `orders`
- [ ] Dev A: create `.env.local`, `lib/supabase.ts`, `lib/types.ts`
- [ ] Dev A: push to GitHub, connect Vercel, add env vars, confirm deploy
- [ ] Dev A: **send Dev B the `.env.local` values + GitHub link**
- [ ] Dev B: pull repo, `npm install`, `npm run dev`, confirm it runs

---

### 10–40 min — Core Build (parallel)

**Dev A**
- [ ] `app/admin/shops/page.tsx` — form: name, owner, phone, area, pincode, category
- [ ] `app/admin/products/page.tsx` — shop dropdown + product fields
- [ ] `app/admin/page.tsx` — 3 stat cards (shops, orders, pending)
- [ ] Use the admin forms to add 2 more shops + products so Dev B has real data

**Dev B**
- [ ] `components/CartProvider.tsx` — React context wrapping localStorage cart:
  - `addToCart(product)`, `removeFromCart(id)`, `clearCart()`, `cartItems`, `cartTotal`
- [ ] `app/layout.tsx` — wrap with `<CartProvider>`, add nav with cart badge
- [ ] `app/page.tsx` — fetch shops, render `<ShopCard>` grid + `<CategoryTabs>`
- [ ] `app/shop/[id]/page.tsx` — fetch shop + products, render product grid
- [ ] `app/browse/page.tsx` — fetch all products with shop name, client-side search + filter
- [ ] `components/ShopCard.tsx`, `ProductCard.tsx`, `CategoryTabs.tsx`

---

### 40–65 min — Orders (parallel)

**Dev A**
- [ ] `app/admin/orders/page.tsx` — fetch orders with nested items, status dropdown, Realtime
- [ ] Status dropdown PATCHes immediately on change via Supabase update

**Dev B**
- [ ] `app/cart/page.tsx` — render cart items, qty stepper, total, checkout button
- [ ] `app/checkout/page.tsx` — form + COD badge + `placeOrder()` that inserts to Supabase
- [ ] `app/order-success/page.tsx` — show order ID from URL param, clear cart

---

### 65–80 min — Integration test
- [ ] Both: full end-to-end run together
- [ ] Dev A has `admin/orders` open — Dev B places a test order — confirm it appears live via Realtime
- [ ] Fix any type errors, missing fields, bad Supabase queries

---

### 80–90 min — Final check + demo seed
- [ ] Add 2 more shops + products via admin forms
- [ ] Full demo run: homepage → shop → cart → checkout → success → admin sees order
- [ ] Verify Vercel deploy has latest code
- [ ] Check mobile layout on Tailwind breakpoints (sm: prefix where needed)

---

## Key Supabase Queries (reference)

```ts
import { supabase } from '@/lib/supabase'

// All active shops
const { data: shops } = await supabase.from('shops').select('*').eq('is_active', true)

// One shop with its products
const { data: shop } = await supabase
  .from('shops').select('*, products(*)').eq('id', id).single()

// All products with shop name
const { data: products } = await supabase
  .from('products').select('*, shops(name, area)').eq('is_available', true)

// All orders with items + product names
const { data: orders } = await supabase
  .from('orders')
  .select('*, order_items(quantity, price_at_order, products(name))')
  .order('created_at', { ascending: false })

// Insert order (always chain .select() or id is undefined)
const { data: order, error } = await supabase
  .from('orders').insert([{ ...fields }]).select().single()

// Insert order items
await supabase.from('order_items').insert(items)

// Update order status
await supabase.from('orders').update({ status }).eq('id', orderId)

// Count rows
const { count } = await supabase
  .from('orders').select('*', { count: 'exact', head: true })

// Realtime subscription
supabase.channel('orders-live')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' },
    payload => console.log(payload.new))
  .subscribe()
```

---

## Pages Checklist

### Customer
- [ ] `/` — homepage: category tabs + shop grid
- [ ] `/browse` — all products: search + category filter
- [ ] `/shop/[id]` — shop info + product catalog
- [ ] `/cart` — item list, qty control, total
- [ ] `/checkout` — COD form
- [ ] `/order-success` — confirmation with order ID

### Admin
- [ ] `/admin` — stats: total shops, total orders, pending
- [ ] `/admin/shops` — add shop form
- [ ] `/admin/products` — add product form
- [ ] `/admin/orders` — orders table + live Realtime + status dropdown

---

## MVP Constraints (intentional cuts)

Not in scope — save for v2:

- No auth (customer or shop owner login)
- No payment gateway (COD only)
- No shop owner self-serve portal
- No image upload (image URLs only)
- No delivery partner integration
- No commission calculation
- No SMS/email notifications
- RLS is disabled — enable + add policies before going public

---

## What "Done" Looks Like

Demo this exact sequence at the 90-min mark:

1. Open `/admin/shops` → add "Raju Electronics, Shankar Nagar"
2. Open `/admin/products` → add 3 products to that shop
3. Open `/` → find the shop → open its catalog
4. Add 2 products to cart → fill checkout → place COD order
5. Open `/admin/orders` → order appears live (no refresh) → change status to Confirmed

If that loop works on the Vercel URL, the MVP is done.

---

## Post-MVP Priorities (v2)

1. Supabase Auth — shop owner login + self-serve catalog
2. RLS policies per shop owner
3. Razorpay / UPI payment gateway
4. Delivery partner assignment
5. Commission report — `order_items` grouped by `shop_id`
6. Customer order history — phone-number lookup, no login needed
7. SMS via Fast2SMS or Twilio

---

---

# Dev A — Personal Runbook
> **Your domain:** Project setup, Supabase, shared utilities, admin panel
> **Critical:** Get `.env.local` to Dev B within 10 minutes or they're blocked.

---

## Files You Own

```
lib/supabase.ts
lib/types.ts
app/admin/page.tsx
app/admin/shops/page.tsx
app/admin/products/page.tsx
app/admin/orders/page.tsx
components/AdminOrderRow.tsx
```

---

## 90-Minute Checklist

### 0–10 min — Project + Supabase
- [ ] `npx create-next-app@latest localshop --typescript --tailwind --app --no-src-dir --import-alias "@/*"`
- [ ] `cd localshop && npm install @supabase/supabase-js`
- [ ] Create Supabase project (supabase.com → New Project → Mumbai)
- [ ] SQL Editor → run full schema + seed + RLS disable
- [ ] Database → Replication → enable `orders` table for Realtime
- [ ] Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Create `lib/supabase.ts` and `lib/types.ts` (copy from main plan)
- [ ] `git init && git remote add origin <your-repo> && git push`
- [ ] Vercel → import project → add env vars → confirm deploy URL works
- [ ] **Send Dev B: `.env.local` values + repo URL**

### 10–40 min — Admin forms

**`app/admin/shops/page.tsx`**
```tsx
'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

const CATEGORIES = ['grocery', 'electronics', 'clothing', 'pharmacy', 'food']

export default function AddShopPage() {
  const [form, setForm] = useState({ name: '', owner_name: '', phone: '', area: '', pincode: '', category: 'grocery' })
  const [msg, setMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const { data, error } = await supabase.from('shops').insert([form]).select().single()
    if (error) { setMsg(`Error: ${error.message}`); return }
    setMsg(`Shop "${data.name}" added! ID: ${data.id}`)
    setForm({ name: '', owner_name: '', phone: '', area: '', pincode: '', category: 'grocery' })
  }

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Add Shop</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {['name', 'owner_name', 'phone', 'area', 'pincode'].map(field => (
          <input key={field} required={field === 'name'}
            placeholder={field.replace('_', ' ')}
            value={(form as any)[field]}
            onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
            className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        ))}
        <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
          className="w-full border rounded-lg px-4 py-2 text-sm">
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit" className="w-full bg-black text-white py-2 rounded-lg font-medium hover:bg-gray-800">
          Add Shop
        </button>
      </form>
      {msg && <p className="mt-4 text-sm text-gray-600">{msg}</p>}
    </div>
  )
}
```

**`app/admin/products/page.tsx`**
```tsx
'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Shop } from '@/lib/types'

const CATEGORIES = ['grocery', 'electronics', 'clothing', 'pharmacy', 'food']

export default function AddProductPage() {
  const [shops, setShops] = useState<Shop[]>([])
  const [form, setForm] = useState({ shop_id: '', name: '', description: '', price: '', image_url: '', category: 'electronics' })
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.from('shops').select('id, name').eq('is_active', true).order('name')
      .then(({ data }) => { if (data) { setShops(data as Shop[]); setForm(f => ({ ...f, shop_id: String(data[0]?.id || '') })) } })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('products').insert([{
      shop_id: +form.shop_id, name: form.name, description: form.description,
      price: +form.price, image_url: form.image_url, category: form.category
    }])
    if (error) { setMsg(`Error: ${error.message}`); return }
    setMsg(`Product "${form.name}" added!`)
    setForm(f => ({ ...f, name: '', description: '', price: '', image_url: '' }))
  }

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Add Product</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <select value={form.shop_id} onChange={e => setForm(f => ({ ...f, shop_id: e.target.value }))}
          className="w-full border rounded-lg px-4 py-2 text-sm">
          {shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        {['name', 'description', 'price', 'image_url'].map(field => (
          <input key={field} required={field === 'name' || field === 'price'}
            placeholder={field.replace('_', ' ')} type={field === 'price' ? 'number' : 'text'}
            value={(form as any)[field]}
            onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
            className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        ))}
        <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
          className="w-full border rounded-lg px-4 py-2 text-sm">
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit" className="w-full bg-black text-white py-2 rounded-lg font-medium hover:bg-gray-800">
          Add Product
        </button>
      </form>
      {msg && <p className="mt-4 text-sm text-gray-600">{msg}</p>}
    </div>
  )
}
```

**`app/admin/page.tsx`** — stats dashboard
```tsx
import { supabase } from '@/lib/supabase'

export default async function AdminPage() {
  const [{ count: shops }, { count: orders }, { count: pending }] = await Promise.all([
    supabase.from('shops').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ])

  const stats = [
    { label: 'Total Shops', value: shops },
    { label: 'Total Orders', value: orders },
    { label: 'Pending Orders', value: pending },
  ]

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-3 gap-4">
        {stats.map(s => (
          <div key={s.label} className="border rounded-xl p-5">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="text-3xl font-bold mt-1">{s.value ?? 0}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex gap-4">
        <a href="/admin/shops" className="bg-black text-white px-4 py-2 rounded-lg text-sm">Add Shop</a>
        <a href="/admin/products" className="border px-4 py-2 rounded-lg text-sm">Add Product</a>
        <a href="/admin/orders" className="border px-4 py-2 rounded-lg text-sm">View Orders</a>
      </div>
    </div>
  )
}
```

### 40–65 min — Orders table + Realtime

**`app/admin/orders/page.tsx`** — this is a Client Component because of Realtime
```tsx
'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Order } from '@/lib/types'

const STATUSES = ['pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled']
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  out_for_delivery: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])

  async function fetchOrders() {
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(quantity, price_at_order, products(name))')
      .order('created_at', { ascending: false })
    if (data) setOrders(data as Order[])
  }

  async function updateStatus(id: number, status: string) {
    await supabase.from('orders').update({ status }).eq('id', id)
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
  }

  useEffect(() => {
    fetchOrders()
    const channel = supabase.channel('admin-orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' },
        async ({ new: newOrder }) => {
          const { data } = await supabase
            .from('orders')
            .select('*, order_items(quantity, price_at_order, products(name))')
            .eq('id', (newOrder as Order).id).single()
          if (data) setOrders(prev => [data as Order, ...prev])
        }
      ).subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Orders <span className="text-sm font-normal text-green-600 ml-2">● live</span></h1>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="pb-3 pr-4">#</th>
              <th className="pb-3 pr-4">Customer</th>
              <th className="pb-3 pr-4">Items</th>
              <th className="pb-3 pr-4">Total</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3">Time</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="border-b hover:bg-gray-50">
                <td className="py-3 pr-4 font-mono">#{order.id}</td>
                <td className="py-3 pr-4">
                  <p className="font-medium">{order.customer_name}</p>
                  <p className="text-gray-500 text-xs">{order.customer_phone}</p>
                  <p className="text-gray-400 text-xs">{order.delivery_address}</p>
                </td>
                <td className="py-3 pr-4 text-gray-600 text-xs">
                  {order.order_items?.map(i => `${i.quantity}× ${i.products?.name}`).join(', ')}
                </td>
                <td className="py-3 pr-4 font-medium">₹{Number(order.total_amount).toFixed(0)}</td>
                <td className="py-3 pr-4">
                  <select value={order.status}
                    onChange={e => updateStatus(order.id, e.target.value)}
                    className={`text-xs px-2 py-1 rounded-full border-0 font-medium ${STATUS_COLORS[order.status] || ''}`}>
                    {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </td>
                <td className="py-3 text-gray-400 text-xs">
                  {new Date(order.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="text-center text-gray-400 py-12">No orders yet</p>}
      </div>
    </div>
  )
}
```

### 65–80 min — Watch integration test
- [ ] Keep `/admin/orders` open while Dev B places a test order
- [ ] Confirm new order row appears via Realtime without page refresh
- [ ] Fix any empty data issues — likely RLS or missing `.select()` after insert

### 80–90 min — Demo seed + Vercel check
- [ ] Add 2 more shops + products via admin forms
- [ ] Check Vercel deploy has the latest push
- [ ] Verify admin pages work on the production URL

---

## Watch Out For
- **`.select().single()` after `.insert()`** — without this, `data` is null and you can't get the new row's ID
- **`+form.price` and `+form.shop_id`** — form state is strings, Supabase needs numbers. Cast them
- **Realtime needs table enabled** — Dashboard → Database → Replication → toggle `orders`
- **RLS silently blocks** — if queries return empty arrays with no error, re-run the `DISABLE ROW LEVEL SECURITY` statements
- **Server vs Client components** — stats page can be `async` Server Component. Orders page must be `'use client'` for Realtime

---

## Sync Points with Dev B

| Time | Action |
|------|--------|
| ~8 min | Send `.env.local` values + repo URL |
| ~25 min | "Supabase has 3 shops + 9 products — switch off any dummy data" |
| ~60 min | Open `/admin/orders` → Dev B places test order → both confirm it appears |

---

---

# Dev B — Personal Runbook
> **Your domain:** All customer-facing pages, cart state, checkout flow
> **Build with dummy data first.** Swap to Supabase queries once Dev A sends `.env.local`.

---

## Files You Own

```
app/page.tsx
app/browse/page.tsx
app/shop/[id]/page.tsx
app/cart/page.tsx
app/checkout/page.tsx
app/order-success/page.tsx
app/layout.tsx             ← add CartProvider + nav here
components/CartProvider.tsx
components/ShopCard.tsx
components/ProductCard.tsx
components/CategoryTabs.tsx
```

---

## 90-Minute Checklist

### 0–10 min — Build CartProvider while Dev A sets up
- [ ] Pull repo once Dev A pushes, run `npm install && npm run dev`
- [ ] Create `components/CartProvider.tsx` immediately — no Supabase needed:

```tsx
'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { CartItem } from '@/lib/types'

type CartContextType = {
  cartItems: CartItem[]
  addToCart: (item: Omit<CartItem, 'quantity'>) => void
  removeFromCart: (product_id: number) => void
  updateQty: (product_id: number, qty: number) => void
  clearCart: () => void
  cartTotal: number
  cartCount: number
}

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('cart')
    if (stored) setCartItems(JSON.parse(stored))
  }, [])

  const save = (items: CartItem[]) => {
    setCartItems(items)
    localStorage.setItem('cart', JSON.stringify(items))
  }

  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    const existing = cartItems.find(i => i.product_id === item.product_id)
    if (existing) save(cartItems.map(i => i.product_id === item.product_id ? { ...i, quantity: i.quantity + 1 } : i))
    else save([...cartItems, { ...item, quantity: 1 }])
  }

  const removeFromCart = (product_id: number) => save(cartItems.filter(i => i.product_id !== product_id))

  const updateQty = (product_id: number, qty: number) => {
    if (qty <= 0) { removeFromCart(product_id); return }
    save(cartItems.map(i => i.product_id === product_id ? { ...i, quantity: qty } : i))
  }

  const clearCart = () => save([])
  const cartTotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0)
  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0)

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQty, clearCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
```

- [ ] Wrap `app/layout.tsx` with `<CartProvider>` and add a top nav:
```tsx
import { CartProvider } from '@/components/CartProvider'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <nav className="border-b px-6 py-3 flex items-center justify-between">
            <a href="/" className="font-bold text-lg">LocalShop</a>
            <div className="flex gap-4 text-sm">
              <a href="/browse" className="hover:underline">Browse</a>
              <a href="/cart" className="hover:underline">Cart <CartBadge /></a>
            </div>
          </nav>
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  )
}
```

### 10–40 min — Customer pages

**`app/page.tsx` — Homepage**
```tsx
import { supabase } from '@/lib/supabase'
import ShopCard from '@/components/ShopCard'
import CategoryTabs from '@/components/CategoryTabs'

export default async function HomePage() {
  const { data: shops } = await supabase.from('shops').select('*').eq('is_active', true)
  return (
    <div className="px-6 py-8">
      <h1 className="text-3xl font-bold mb-2">Your street. Online.</h1>
      <p className="text-gray-500 mb-6">Order from shops in your neighborhood.</p>
      <CategoryTabs />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">
        {shops?.map(shop => <ShopCard key={shop.id} shop={shop} />)}
      </div>
    </div>
  )
}
```

**`app/shop/[id]/page.tsx` — Shop catalog**
```tsx
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/ProductCard'

export default async function ShopPage({ params }: { params: { id: string } }) {
  const { data: shop } = await supabase
    .from('shops').select('*, products(*)').eq('id', params.id).single()
  if (!shop) return <p className="p-6 text-gray-500">Shop not found.</p>
  return (
    <div className="px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{shop.name}</h1>
        <p className="text-gray-500 text-sm">{shop.area} · <span className="capitalize">{shop.category}</span></p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {shop.products?.filter((p: any) => p.is_available).map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}
```

**`app/browse/page.tsx`** — must be `'use client'` for real-time search filter:
```tsx
'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/ProductCard'
import { Product } from '@/lib/types'

const CATEGORIES = ['all', 'grocery', 'electronics', 'clothing', 'pharmacy', 'food']

export default function BrowsePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')

  useEffect(() => {
    supabase.from('products').select('*, shops(name, area)').eq('is_available', true)
      .then(({ data }) => { if (data) setProducts(data as Product[]) })
  }, [])

  const filtered = products.filter(p =>
    (category === 'all' || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="px-6 py-8">
      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search products..."
        className="w-full border rounded-xl px-4 py-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-black"
      />
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap border transition-colors ${category === c ? 'bg-black text-white border-black' : 'border-gray-300 hover:border-black'}`}>
            {c === 'all' ? 'All' : c}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
      {filtered.length === 0 && <p className="text-center text-gray-400 py-12">No products found</p>}
    </div>
  )
}
```

### 40–65 min — Cart, Checkout, Success

**`app/cart/page.tsx`**
```tsx
'use client'
import { useCart } from '@/components/CartProvider'
import { useRouter } from 'next/navigation'

export default function CartPage() {
  const { cartItems, updateQty, removeFromCart, cartTotal } = useCart()
  const router = useRouter()

  if (cartItems.length === 0) return (
    <div className="p-6 text-center">
      <p className="text-gray-400 mb-4">Your cart is empty.</p>
      <a href="/browse" className="text-sm underline">Browse products →</a>
    </div>
  )

  return (
    <div className="max-w-lg mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Cart</h1>
      <div className="space-y-4">
        {cartItems.map(item => (
          <div key={item.product_id} className="flex items-center justify-between border-b pb-4">
            <div className="flex-1">
              <p className="font-medium text-sm">{item.name}</p>
              <p className="text-gray-500 text-xs">₹{item.price} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateQty(item.product_id, item.quantity - 1)}
                className="w-7 h-7 border rounded-full text-sm hover:bg-gray-100">−</button>
              <span className="w-6 text-center text-sm">{item.quantity}</span>
              <button onClick={() => updateQty(item.product_id, item.quantity + 1)}
                className="w-7 h-7 border rounded-full text-sm hover:bg-gray-100">+</button>
            </div>
            <p className="w-16 text-right text-sm font-medium">₹{item.price * item.quantity}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-between items-center">
        <span className="font-bold text-lg">Total</span>
        <span className="font-bold text-lg">₹{cartTotal.toFixed(0)}</span>
      </div>
      <button onClick={() => router.push('/checkout')}
        className="mt-6 w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800">
        Proceed to Checkout →
      </button>
    </div>
  )
}
```

**`app/checkout/page.tsx`**
```tsx
'use client'
import { useState } from 'react'
import { useCart } from '@/components/CartProvider'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart()
  const router = useRouter()
  const [form, setForm] = useState({ name: '', phone: '', address: '', pincode: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!/^\d{10}$/.test(form.phone)) { setError('Enter a valid 10-digit phone number'); return }
    if (cartItems.length === 0) { setError('Your cart is empty'); return }
    setLoading(true); setError('')
    try {
      const { data: order, error: orderErr } = await supabase.from('orders').insert([{
        customer_name: form.name,
        customer_phone: form.phone,
        delivery_address: form.address,
        pincode: form.pincode,
        total_amount: cartTotal,
        payment_method: 'COD',
      }]).select().single()
      if (orderErr) throw orderErr

      const { error: itemsErr } = await supabase.from('order_items').insert(
        cartItems.map(i => ({
          order_id: order.id,
          product_id: i.product_id,
          shop_id: i.shop_id,
          quantity: i.quantity,
          price_at_order: i.price,
        }))
      )
      if (itemsErr) throw itemsErr

      clearCart()
      router.push(`/order-success?id=${order.id}`)
    } catch (err: any) {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">Checkout</h1>
      <p className="text-gray-500 text-sm mb-6">{cartItems.length} items · ₹{cartTotal.toFixed(0)}</p>
      <div className="inline-block bg-yellow-100 text-yellow-800 text-xs font-medium px-3 py-1 rounded-full mb-6">
        Cash on Delivery
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        {[
          { key: 'name', label: 'Full Name', type: 'text' },
          { key: 'phone', label: 'Phone Number', type: 'tel' },
          { key: 'pincode', label: 'Pincode', type: 'text' },
        ].map(({ key, label, type }) => (
          <input key={key} required type={type} placeholder={label}
            value={(form as any)[key]}
            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            className="w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        ))}
        <textarea required placeholder="Delivery Address" rows={3}
          value={form.address}
          onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
          className="w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
        />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button type="submit" disabled={loading}
          className="w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800 disabled:opacity-50">
          {loading ? 'Placing order...' : 'Place Order'}
        </button>
      </form>
    </div>
  )
}
```

**`app/order-success/page.tsx`**
```tsx
'use client'
import { useSearchParams } from 'next/navigation'

export default function OrderSuccessPage() {
  const params = useSearchParams()
  const id = params.get('id')
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-2xl mb-4">✓</div>
      <h1 className="text-2xl font-bold mb-2">Order #{id} placed!</h1>
      <p className="text-gray-500 mb-8">We'll call you to confirm delivery.</p>
      <a href="/" className="text-sm underline text-gray-500">Back to Home</a>
    </div>
  )
}
```

### 65–80 min — Integration test
- [ ] Full run with Dev A watching `/admin/orders` — place an order, confirm it appears live
- [ ] Check `CartProvider` hydrates correctly from localStorage on page refresh
- [ ] Make sure `clearCart()` fires after order success (already in checkout, not in success page)

### 80–90 min — Final check
- [ ] Cart badge shows in nav on all pages
- [ ] All prices formatted as `₹XX`
- [ ] Category filter works on both homepage and browse
- [ ] Pages look reasonable on mobile (use `sm:` Tailwind breakpoints)

---

## Watch Out For
- **`+product.price` when adding to cart** — Supabase NUMERIC returns as string. Cast: `price: +product.price`
- **`clearCart()` in checkout after success** — not in `order-success/page.tsx`. It's called right before `router.push()`
- **`price_at_order: i.price`** — use stored cart price, never refetch. Price could change between add and buy
- **Server vs Client components** — Homepage and ShopPage can be `async` Server Components (faster). Browse and Cart must be `'use client'` (they have state)
- **`useSearchParams()` needs Suspense** — wrap `order-success/page.tsx` content in `<Suspense>` if Next.js warns about it

---

## Sync Points with Dev A

| Time | What to listen for |
|------|----|
| ~8 min | Dev A sends `.env.local` values → confirm `npm run dev` connects to Supabase |
| ~25 min | "Shops and products are in Supabase" → verify on your homepage |
| ~60 min | Sit together — place a test order, both confirm it appears in admin live |
