'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const STATUSES = [
  'pending',
  'confirmed',
  'out_for_delivery',
  'delivered',
  'cancelled',
]

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  async function fetchOrders() {
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(quantity, price_at_order, products(name))')
      .order('created_at', { ascending: false })
    if (data) setOrders(data)
    setLoading(false)
  }

  async function updateStatus(id, status) {
    await supabase.from('orders').update({ status }).eq('id', id)
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    )
  }

  useEffect(() => {
    fetchOrders()
    const channel = supabase
      .channel('admin-orders')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        async ({ new: newOrder }) => {
          const { data } = await supabase
            .from('orders')
            .select(
              '*, order_items(quantity, price_at_order, products(name))'
            )
            .eq('id', newOrder.id)
            .single()
          if (data) setOrders((prev) => [data, ...prev])
        }
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return (
    <div className="page">
      <h1 className="section-title">
        <span className="section-title__accent">⬡</span> Orders
        <span className="live-dot">LIVE</span>
      </h1>
      {loading ? (
        <div>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 60, marginBottom: 8 }}
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">📋</div>
          <p className="empty-state__text">No orders yet.</p>
        </div>
      ) : (
        <div className="orders-table-wrap">
          <table className="orders-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <span className="order-id">#{order.id}</span>
                  </td>
                  <td>
                    <p className="order-customer-name">
                      {order.customer_name}
                    </p>
                    <p className="order-customer-phone">
                      {order.customer_phone}
                    </p>
                    <p className="order-customer-address">
                      {order.delivery_address}
                    </p>
                  </td>
                  <td>
                    <span className="order-items-list">
                      {order.order_items
                        ?.map(
                          (i) =>
                            `${i.quantity}× ${i.products?.name || 'Product'}`
                        )
                        .join(', ')}
                    </span>
                  </td>
                  <td>
                    <span className="order-amount">
                      ₹{Number(order.total_amount).toFixed(0)}
                    </span>
                  </td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(order.id, e.target.value)
                      }
                      className={`status-select status-select--${order.status}`}
                      id={`status-select-${order.id}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span className="order-time">
                      {new Date(order.created_at).toLocaleTimeString(
                        'en-IN',
                        { hour: '2-digit', minute: '2-digit' }
                      )}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
