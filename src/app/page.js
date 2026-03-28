'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ShopCard from '@/components/ShopCard'
import CategoryTabs from '@/components/CategoryTabs'
import Link from 'next/link'

const CITIES = [
  { value: 'all', label: '📍 All Locations' },
  { value: 'raipur', label: 'Raipur' },
  { value: 'bhilai', label: 'Bhilai' },
  { value: 'durg', label: 'Durg' },
  { value: 'bilaspur', label: 'Bilaspur' },
  { value: 'korba', label: 'Korba' },
]

export default function HomePage() {
  const [shops, setShops] = useState([])
  const [category, setCategory] = useState('all')
  const [city, setCity] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('shops')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setShops(data)
        setLoading(false)
      })
  }, [])

  const filtered = shops.filter(
    (s) =>
      (category === 'all' || s.category === category) &&
      (city === 'all' || (s.area && s.area.toLowerCase().includes(city.toLowerCase())))
  )

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <p className="hero__eyebrow">Hyperlocal Commerce</p>
        <h1 className="hero__title">
          Your street.{' '}
          <span className="hero__title-accent">Online.</span>
        </h1>
        <p className="hero__subtitle">
          Order from shops in your neighborhood — groceries, electronics,
          clothing and more. Delivered to your door, cash on delivery.
        </p>
        <div className="hero__actions">
          <Link href="/browse" className="btn btn--primary" id="hero-browse-btn">
            BROWSE PRODUCTS
          </Link>
          <Link href="/admin" className="btn btn--secondary" id="hero-admin-btn">
            ADMIN PANEL
          </Link>
        </div>
      </section>

      <div className="scanline" />

      {/* Shops Grid */}
      <section className="page" style={{ paddingTop: 0 }}>
        {/* Location + Category Filters */}
        <div className="filters-bar">
          <div className="location-filter" id="location-filter">
            <label className="location-filter__label">📍 DELIVERING TO</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="location-filter__select"
              id="city-select"
            >
              {CITIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <CategoryTabs active={category} onChange={setCategory} />
        </div>

        <div style={{ marginTop: 'var(--sp-6)' }}>
          {loading ? (
            <div className="grid grid--4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton" style={{ height: 180 }} />
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid--4">
              {filtered.map((shop) => (
                <ShopCard key={shop.id} shop={shop} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state__icon">🏪</div>
              <p className="empty-state__text">
                No shops found{city !== 'all' ? ` in ${CITIES.find((c) => c.value === city)?.label || city}` : ''}{category !== 'all' ? ` for ${category}` : ''}.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
