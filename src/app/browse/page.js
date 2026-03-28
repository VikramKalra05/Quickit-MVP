'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/ProductCard'
import CategoryTabs from '@/components/CategoryTabs'

export default function BrowsePage() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('products')
      .select('*, shops(name, area)')
      .eq('is_available', true)
      .then(({ data }) => {
        if (data) setProducts(data)
        setLoading(false)
      })
  }, [])

  const filtered = products.filter(
    (p) =>
      (category === 'all' || p.category === category) &&
      p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page">
      <h1 className="section-title">
        <span className="section-title__accent">⬡</span> Browse Products
      </h1>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="SEARCH PRODUCTS..."
        className="search-input"
        id="browse-search"
      />
      <CategoryTabs active={category} onChange={setCategory} />
      <div style={{ marginTop: 'var(--sp-6)' }}>
        {loading ? (
          <div className="grid grid--4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton" style={{ height: 240 }} />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid--4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state__icon">📦</div>
            <p className="empty-state__text">No products found.</p>
          </div>
        )}
      </div>
    </div>
  )
}
