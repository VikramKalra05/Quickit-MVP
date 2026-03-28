'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function AdminPage() {
  const [stats, setStats] = useState({ shops: 0, orders: 0, pending: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase
        .from('shops')
        .select('*', { count: 'exact', head: true }),
      supabase
        .from('orders')
        .select('*', { count: 'exact', head: true }),
      supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending'),
    ]).then(([shopRes, orderRes, pendingRes]) => {
      setStats({
        shops: shopRes.count ?? 0,
        orders: orderRes.count ?? 0,
        pending: pendingRes.count ?? 0,
      })
      setLoading(false)
    })
  }, [])

  const cards = [
    { label: 'Total Shops', value: stats.shops, variant: 'primary' },
    { label: 'Total Orders', value: stats.orders, variant: 'secondary' },
    { label: 'Pending Orders', value: stats.pending, variant: 'tertiary' },
  ]

  return (
    <div className="page">
      <h1 className="section-title">
        <span className="section-title__accent">⬡</span> Admin Dashboard
      </h1>
      <div className="admin-stats">
        {cards.map((s) => (
          <div key={s.label} className={`stat-card stat-card--${s.variant}`}>
            <p className="stat-card__label">{s.label}</p>
            <p className="stat-card__value">
              {loading ? '—' : s.value}
            </p>
          </div>
        ))}
      </div>
      <div className="admin-actions">
        <Link href="/admin/shops" className="btn btn--primary" id="admin-add-shop">
          ADD SHOP
        </Link>
        <Link href="/admin/products" className="btn btn--secondary" id="admin-add-product">
          ADD PRODUCT
        </Link>
        <Link href="/admin/orders" className="btn btn--secondary" id="admin-view-orders">
          VIEW ORDERS
        </Link>
      </div>
    </div>
  )
}
