'use client'
import { useState, useEffect } from 'react'
import { useCart } from '@/components/CartProvider'
import { useAuth } from '@/components/AuthProvider'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart()
  const { isAuthenticated, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Pre-fill from profile
  useEffect(() => {
    if (profile) {
      setForm((f) => ({
        ...f,
        name: profile.full_name || f.name,
        phone: profile.phone || f.phone,
      }))
    }
  }, [profile])

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/auth')
    }
  }, [authLoading, isAuthenticated, router])

  if (authLoading) {
    return (
      <div className="page page--center">
        <div className="auth-loading">
          <div className="auth-loading__spinner" />
          <p className="auth-loading__text">LOADING...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  async function handleSubmit(e) {
    e.preventDefault()
    if (!/^\d{10}$/.test(form.phone)) {
      setError('Enter a valid 10-digit phone number')
      return
    }
    if (cartItems.length === 0) {
      setError('Your cart is empty')
      return
    }
    setLoading(true)
    setError('')

    try {
      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert([
          {
            customer_name: form.name,
            customer_phone: form.phone,
            delivery_address: form.address,
            pincode: form.pincode,
            total_amount: cartTotal,
            payment_method: 'COD',
          },
        ])
        .select()
        .single()
      if (orderErr) throw orderErr

      const { error: itemsErr } = await supabase.from('order_items').insert(
        cartItems.map((i) => ({
          order_id: order.id,
          product_id: i.product_id,
          shop_id: i.shop_id,
          quantity: i.quantity,
          price_at_order: i.price,
        }))
      )
      if (itemsErr) throw itemsErr

      clearCart()
      router.push(`/order-success?id=${order.id}&address=${encodeURIComponent(form.address)}`)
    } catch (err) {
      console.error('Order error:', err)
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="page page--narrow">
      <h1 className="section-title">
        <span className="section-title__accent">⬡</span> Checkout
      </h1>
      <p
        style={{
          color: 'var(--on-surface-dim)',
          fontSize: '0.85rem',
          marginBottom: 'var(--sp-4)',
        }}
      >
        {cartItems.length} item{cartItems.length !== 1 ? 's' : ''} · ₹
        {cartTotal.toFixed(0)}
      </p>
      <div className="cod-badge">💵 Cash on Delivery</div>

      <form onSubmit={handleSubmit} className="form-group">
        <input
          required
          type="text"
          placeholder="FULL NAME"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="form-input"
          id="checkout-name"
        />
        <input
          required
          type="tel"
          placeholder="PHONE NUMBER (10 DIGITS)"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          className="form-input"
          id="checkout-phone"
        />
        <input
          type="text"
          placeholder="PINCODE"
          value={form.pincode}
          onChange={(e) =>
            setForm((f) => ({ ...f, pincode: e.target.value }))
          }
          className="form-input"
          id="checkout-pincode"
        />
        <textarea
          required
          placeholder="DELIVERY ADDRESS"
          rows={3}
          value={form.address}
          onChange={(e) =>
            setForm((f) => ({ ...f, address: e.target.value }))
          }
          className="form-textarea"
          id="checkout-address"
        />
        {error && <div className="form-msg form-msg--error">{error}</div>}
        <button
          type="submit"
          disabled={loading}
          className="btn btn--primary"
          style={{
            width: '100%',
            justifyContent: 'center',
            opacity: loading ? 0.5 : 1,
          }}
          id="place-order-btn"
        >
          {loading ? 'PLACING ORDER...' : 'PLACE ORDER'}
        </button>
      </form>
    </div>
  )
}
