'use client'
import { useCart } from '@/components/CartProvider'
import { useAuth } from '@/components/AuthProvider'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function CartPage() {
  const { cartItems, updateQty, removeFromCart, cartTotal, loaded } = useCart()
  const { isAuthenticated, loading: authLoading } = useAuth()
  const router = useRouter()

  // If not logged in, show login prompt
  if (!authLoading && !isAuthenticated) {
    return (
      <div className="page page--narrow page--center">
        <div className="empty-state">
          <div className="empty-state__icon">🔒</div>
          <p className="empty-state__text">
            Sign in to add items to your cart and place orders.
          </p>
          <Link href="/auth" className="btn btn--primary" id="cart-login-btn">
            SIGN IN TO CONTINUE
          </Link>
        </div>
      </div>
    )
  }

  if (!loaded || authLoading) {
    return (
      <div className="page page--narrow">
        <h1 className="section-title">
          <span className="section-title__accent">⬡</span> Cart
        </h1>
        <div className="skeleton" style={{ height: 60, marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 60, marginBottom: 12 }} />
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="page page--narrow page--center">
        <div className="empty-state">
          <div className="empty-state__icon">🛒</div>
          <p className="empty-state__text">Your cart is empty.</p>
          <Link href="/browse" className="empty-state__link" id="cart-browse-link">
            Browse Products →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page page--narrow">
      <h1 className="section-title">
        <span className="section-title__accent">⬡</span> Cart
      </h1>
      <div>
        {cartItems.map((item) => (
          <div key={item.product_id} className="cart-item">
            <div className="cart-item__info">
              <p className="cart-item__name">{item.name}</p>
              <p className="cart-item__price-each">₹{item.price} each</p>
            </div>
            <div className="cart-item__controls">
              <button
                onClick={() => updateQty(item.product_id, item.quantity - 1)}
                className="cart-qty-btn"
                id={`cart-minus-${item.product_id}`}
              >
                −
              </button>
              <span className="cart-qty">{item.quantity}</span>
              <button
                onClick={() => updateQty(item.product_id, item.quantity + 1)}
                className="cart-qty-btn"
                id={`cart-plus-${item.product_id}`}
              >
                +
              </button>
            </div>
            <span className="cart-item__total">
              ₹{(item.price * item.quantity).toFixed(0)}
            </span>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <span className="cart-summary__label">TOTAL</span>
        <span className="cart-summary__total">₹{cartTotal.toFixed(0)}</span>
      </div>
      <button
        onClick={() => router.push('/checkout')}
        className="btn btn--primary"
        style={{ width: '100%', justifyContent: 'center', marginTop: 'var(--sp-4)' }}
        id="checkout-btn"
      >
        PROCEED TO CHECKOUT →
      </button>
    </div>
  )
}
