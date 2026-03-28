'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

const CATEGORIES = ['grocery', 'electronics', 'clothing', 'pharmacy', 'food']

export default function AddShopPage() {
  const [form, setForm] = useState({
    name: '',
    owner_name: '',
    phone: '',
    area: '',
    pincode: '',
    category: 'grocery',
  })
  const [msg, setMsg] = useState('')
  const [isError, setIsError] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setMsg('')
    const { data, error } = await supabase
      .from('shops')
      .insert([form])
      .select()
      .single()
    if (error) {
      setMsg(`Error: ${error.message}`)
      setIsError(true)
      return
    }
    setMsg(`Shop "${data.name}" added! ID: ${data.id}`)
    setIsError(false)
    setForm({
      name: '',
      owner_name: '',
      phone: '',
      area: '',
      pincode: '',
      category: 'grocery',
    })
  }

  return (
    <div className="page page--narrow">
      <h1 className="section-title">
        <span className="section-title__accent">⬡</span> Add Shop
      </h1>
      <form onSubmit={handleSubmit} className="form-group">
        <input
          required
          placeholder="SHOP NAME"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="form-input"
          id="shop-name"
        />
        <input
          placeholder="OWNER NAME"
          value={form.owner_name}
          onChange={(e) =>
            setForm((f) => ({ ...f, owner_name: e.target.value }))
          }
          className="form-input"
          id="shop-owner"
        />
        <input
          placeholder="PHONE"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          className="form-input"
          id="shop-phone"
        />
        <input
          placeholder="AREA"
          value={form.area}
          onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
          className="form-input"
          id="shop-area"
        />
        <input
          placeholder="PINCODE"
          value={form.pincode}
          onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))}
          className="form-input"
          id="shop-pincode"
        />
        <select
          value={form.category}
          onChange={(e) =>
            setForm((f) => ({ ...f, category: e.target.value }))
          }
          className="form-select"
          id="shop-category"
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
          id="shop-submit"
        >
          ADD SHOP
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
