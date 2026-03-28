'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/ProductCard'
import { use } from 'react'

export default function ShopPage({ params }) {
  const { id } = use(params)
  const [shop, setShop] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('shops')
      .select('*, products(*)')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        if (data) setShop(data)
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return (
      <div className="page">
        <div className="skeleton" style={{ height: 40, width: 200, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 20, width: 150, marginBottom: 32 }} />
        <div className="grid grid--4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 240 }} />
          ))}
        </div>
      </div>
    )
  }

  if (!shop) {
    return (
      <div className="page page--center">
        <div className="empty-state">
          <div className="empty-state__icon">🔍</div>
          <p className="empty-state__text">Shop not found.</p>
          <a href="/" className="empty-state__link">← Back to Home</a>
        </div>
      </div>
    )
  }

  const availableProducts = shop.products?.filter((p) => p.is_available) || []

  return (
    <div className="page">
      <div className="shop-header">
        <h1 className="shop-header__name">{shop.name}</h1>
        <div className="shop-header__meta">
          <span>{shop.area || 'Local Area'}</span>
          {shop.category && (
            <>
              <span>·</span>
              <span className="shop-header__cat">{shop.category}</span>
            </>
          )}
        </div>
      </div>
      {availableProducts.length > 0 ? (
        <div className="grid grid--4">
          {availableProducts.map((product) => (
            <ProductCard key={product.id} product={{ ...product, shop_id: shop.id }} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state__icon">📦</div>
          <p className="empty-state__text">No products available in this shop yet.</p>
        </div>
      )}
    </div>
  )
}
