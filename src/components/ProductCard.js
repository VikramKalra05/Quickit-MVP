'use client'
import { useCart } from '@/components/CartProvider'
import { useAuth } from '@/components/AuthProvider'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    // Guest? Send to login
    if (!isAuthenticated) {
      router.push('/auth')
      return
    }

    addToCart({
      product_id: product.id,
      shop_id: product.shop_id,
      name: product.name,
      price: +product.price,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  return (
    <div className="product-card" id={`product-card-${product.id}`}>
      <div className="product-card__image-wrap">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="product-card__image" />
        ) : (
          <div className="product-card__placeholder">
            <span className="product-card__placeholder-icon">📦</span>
          </div>
        )}
      </div>
      <div className="product-card__body">
        <h3 className="product-card__name">{product.name}</h3>
        {product.description && (
          <p className="product-card__desc">{product.description}</p>
        )}
        {product.shops && (
          <p className="product-card__shop">
            {product.shops.name}{product.shops.area ? ` · ${product.shops.area}` : ''}
          </p>
        )}
        <div className="product-card__footer">
          <span className="product-card__price">₹{Number(product.price).toFixed(0)}</span>
          <button
            onClick={handleAdd}
            className={`product-card__add-btn ${added ? 'product-card__add-btn--added' : ''} ${!isAuthenticated ? 'product-card__add-btn--login' : ''}`}
            disabled={added}
            id={`add-to-cart-${product.id}`}
          >
            {added ? '✓ ADDED' : !isAuthenticated ? '🔒 LOGIN' : '+ ADD'}
          </button>
        </div>
      </div>
      <div className="product-card__glow product-card__glow--tl" />
      <div className="product-card__glow product-card__glow--br" />
    </div>
  )
}
