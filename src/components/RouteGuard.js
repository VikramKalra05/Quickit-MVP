'use client'
import { useAuth } from '@/components/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Route guard — wraps a page and redirects if conditions are not met.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {'shop_owner'|'customer'|'any'} [props.requiredRole='any'] — role needed
 * @param {boolean} [props.requireAuth=true] — must be logged in?
 */
export default function RouteGuard({
  children,
  requiredRole = 'any',
  requireAuth = true,
}) {
  const { isAuthenticated, role, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return

    // Not logged in but auth required
    if (requireAuth && !isAuthenticated) {
      router.replace('/auth')
      return
    }

    // Logged in but wrong role
    if (
      requiredRole !== 'any' &&
      isAuthenticated &&
      role &&
      role !== requiredRole
    ) {
      // shop_owner trying to access customer pages or vice versa
      if (role === 'shop_owner') {
        router.replace('/admin')
      } else {
        router.replace('/')
      }
    }
  }, [loading, isAuthenticated, role, requiredRole, requireAuth, router])

  if (loading) {
    return (
      <div className="page page--center">
        <div className="auth-loading">
          <div className="auth-loading__spinner" />
          <p className="auth-loading__text">AUTHENTICATING...</p>
        </div>
      </div>
    )
  }

  if (requireAuth && !isAuthenticated) {
    return null
  }

  if (
    requiredRole !== 'any' &&
    isAuthenticated &&
    role &&
    role !== requiredRole
  ) {
    return null
  }

  return children
}
