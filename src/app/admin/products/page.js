'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const CATEGORIES = ['grocery', 'electronics', 'clothing', 'pharmacy', 'food']

export default function AddProductPage() {
  const [shops, setShops] = useState([])
  const [form, setForm] = useState({
    shop_id: '',
    name: '',
    description: '',
    price: '',
    image_url: '',
    category: 'electronics',
  })
  const [msg, setMsg] = useState('')
  const [isError, setIsError] = useState(false)

  useEffect(() => {
    supabase
      .from('shops')
      .select('id, name')
      .eq('is_active', true)
      .order('name')
      .then(({ data }) => {
        if (data) {
          setShops(data)
          setForm((f) => ({ ...f, shop_id: String(data[0]?.id || '') }))
        }
      })
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setMsg('')
    const { error } = await supabase.from('products').insert([
      {
        shop_id: +form.shop_id,
        name: form.name,
        description: form.description,
        price: +form.price,
        image_url: form.image_url || null,
        category: form.category,
      },
    ])
    if (error) {
      setMsg(`Error: ${error.message}`)
      setIsError(true)
      return
    }
    setMsg(`Product "${form.name}" added!`)
    setIsError(false)
    setForm((f) => ({
      ...f,
      name: '',
      description: '',
      price: '',
      image_url: '',
    }))
  }

  return (
    <div className="page page--narrow">
      <h1 className="section-title">
        <span className="section-title__accent">⬡</span> Add Product
      </h1>
      <form onSubmit={handleSubmit} className="form-group">
        <select
          value={form.shop_id}
          onChange={(e) =>
            setForm((f) => ({ ...f, shop_id: e.target.value }))
          }
          className="form-select"
          id="product-shop"
        >
          {shops.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="PRODUCT NAME"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="form-input"
          id="product-name"
        />
        <input
          placeholder="DESCRIPTION"
          value={form.description}
          onChange={(e) =>
            setForm((f) => ({ ...f, description: e.target.value }))
          }
          className="form-input"
          id="product-desc"
        />
        <input
          required
          type="number"
          placeholder="PRICE (₹)"
          value={form.price}
          onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
          className="form-input"
          id="product-price"
        />
        <input
          placeholder="IMAGE URL (OPTIONAL)"
          value={form.image_url}
          onChange={(e) =>
            setForm((f) => ({ ...f, image_url: e.target.value }))
          }
          className="form-input"
          id="product-image"
        />
        <select
          value={form.category}
          onChange={(e) =>
            setForm((f) => ({ ...f, category: e.target.value }))
          }
          className="form-select"
          id="product-category"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c.toUpperCase()}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="btn btn--primary"
          style={{ width: '100%', justifyContent: 'center' }}
          id="product-submit"
        >
          ADD PRODUCT
        </button>
      </form>
      {msg && (
        <div
          className={`form-msg ${isError ? 'form-msg--error' : ''}`}
          style={{ marginTop: 'var(--sp-4)' }}
        >
          {msg}
        </div>
      )}
    </div>
  )
}
