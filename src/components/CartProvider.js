'use client'
import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('localshop_cart')
      if (stored) setCartItems(JSON.parse(stored))
    } catch {}
    setLoaded(true)
  }, [])

  const save = (items) => {
    setCartItems(items)
    localStorage.setItem('localshop_cart', JSON.stringify(items))
  }

  const addToCart = (item) => {
    const existing = cartItems.find((i) => i.product_id === item.product_id)
    if (existing) {
      save(
        cartItems.map((i) =>
          i.product_id === item.product_id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      )
    } else {
      save([...cartItems, { ...item, quantity: 1 }])
    }
  }

  const removeFromCart = (product_id) =>
    save(cartItems.filter((i) => i.product_id !== product_id))

  const updateQty = (product_id, qty) => {
    if (qty <= 0) {
      removeFromCart(product_id)
      return
    }
    save(
      cartItems.map((i) =>
        i.product_id === product_id ? { ...i, quantity: qty } : i
      )
    )
  }

  const clearCart = () => save([])
  const cartTotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0)
  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        cartTotal,
        cartCount,
        loaded,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
