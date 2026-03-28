'use client'
import RouteGuard from '@/components/RouteGuard'

export default function AdminLayout({ children }) {
  return (
    <RouteGuard requiredRole="shop_owner" requireAuth={true}>
      {children}
    </RouteGuard>
  )
}
