'use client'
import Link from 'next/link'
import { useCart } from '@/components/CartProvider'
import { useAuth } from '@/components/AuthProvider'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function Navbar() {
  const { cartCount } = useCart()
  const { isAuthenticated, profile, role, isShopOwner, signOut, loading } =
    useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  const isAdmin = pathname.startsWith('/admin')
  const isAuthPage = pathname === '/auth'

  // Hide navbar on auth page
  if (isAuthPage) return null

  async function handleSignOut() {
    await signOut()
    setMenuOpen(false)
    router.push('/')
  }

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar__inner">
        <Link href="/" className="navbar__logo" id="navbar-logo">
          <span className="navbar__logo-icon">⬡</span>
          <span className="navbar__logo-text">
            LOCAL<span className="navbar__logo-accent">SHOP</span>
          </span>
        </Link>
        <div className="navbar__links">
          <Link
            href="/browse"
            className={`navbar__link ${pathname === '/browse' ? 'navbar__link--active' : ''}`}
            id="nav-browse"
          >
            BROWSE
          </Link>

          {/* Cart — visible to customers and guests */}
          {(!isAuthenticated || !isShopOwner) && (
            <Link
              href="/cart"
              className={`navbar__link navbar__cart-link ${pathname === '/cart' ? 'navbar__link--active' : ''}`}
              id="nav-cart"
            >
              CART
              {cartCount > 0 && (
                <span className="navbar__cart-badge" id="cart-badge">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Admin — visible only to shop_owner */}
          {isShopOwner && (
            <Link
              href="/admin"
              className={`navbar__link ${isAdmin ? 'navbar__link--active' : ''}`}
              id="nav-admin"
            >
              ADMIN
            </Link>
          )}

          {/* Auth button / user menu */}
          {loading ? null : !isAuthenticated ? (
            <Link href="/auth" className="navbar__auth-btn" id="nav-login">
              SIGN IN
            </Link>
          ) : (
            <div className="navbar__user-wrap">
              <button
                className="navbar__user-btn"
                onClick={() => setMenuOpen(!menuOpen)}
                id="nav-user-btn"
              >
                <span className="navbar__user-avatar">
                  {profile?.full_name?.[0]?.toUpperCase() || '?'}
                </span>
                <span className="navbar__user-role">
                  {role === 'shop_owner' ? '🏪' : '🛒'}
                </span>
              </button>

              {menuOpen && (
                <div className="navbar__dropdown" id="nav-dropdown">
                  <div className="navbar__dropdown-header">
                    <p className="navbar__dropdown-name">
                      {profile?.full_name || 'User'}
                    </p>
                    <p className="navbar__dropdown-role">
                      {role === 'shop_owner' ? 'SHOP OWNER' : 'CUSTOMER'}
                    </p>
                  </div>
                  <div className="navbar__dropdown-divider" />
                  <button
                    onClick={handleSignOut}
                    className="navbar__dropdown-item navbar__dropdown-item--danger"
                    id="nav-signout"
                  >
                    SIGN OUT
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
