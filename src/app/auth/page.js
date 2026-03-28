'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AuthPage() {
  const { isAuthenticated, role, loading, signIn, signUp, signInWithGoogle } =
    useAuth()
  const router = useRouter()

  // Auth state
  const [mode, setMode] = useState('select') // 'select' | 'login' | 'signup'
  const [selectedRole, setSelectedRole] = useState(null) // 'customer' | 'shop_owner'
  const [form, setForm] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && isAuthenticated) {
      if (role === 'shop_owner') {
        router.replace('/admin')
      } else {
        router.replace('/')
      }
    }
  }, [loading, isAuthenticated, role, router])

  function handleRoleSelect(r) {
    setSelectedRole(r)
    setMode('login')
    setError('')
    setSuccess('')
  }

  function goBack() {
    if (mode === 'login' || mode === 'signup') {
      setMode('select')
      setSelectedRole(null)
      setError('')
      setSuccess('')
      setForm({ email: '', password: '', fullName: '', phone: '' })
    }
  }

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const { error: err } = await signIn({
      email: form.email,
      password: form.password,
    })

    if (err) {
      setError(err.message)
      setSubmitting(false)
      return
    }

    // Redirect will happen via the useEffect above
  }

  async function handleSignup(e) {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setSubmitting(true)

    const { error: err } = await signUp({
      email: form.email,
      password: form.password,
      fullName: form.fullName,
      phone: form.phone,
      role: selectedRole,
    })

    if (err) {
      setError(err.message)
      setSubmitting(false)
      return
    }

    setSuccess('Account created! Check your email to verify, or sign in now.')
    setMode('login')
    setSubmitting(false)
  }

  async function handleGoogleSignIn() {
    setError('')
    setGoogleLoading(true)
    const { error: err } = await signInWithGoogle(selectedRole)
    if (err) {
      setError(err.message)
      setGoogleLoading(false)
    }
    // If no error, browser will redirect to Google
  }

  if (loading) {
    return (
      <div className="page page--center">
        <div className="auth-loading">
          <div className="auth-loading__spinner" />
          <p className="auth-loading__text">LOADING...</p>
        </div>
      </div>
    )
  }

  if (isAuthenticated) return null

  return (
    <div className="auth-page">
      {/* Decorative background glows */}
      <div className="auth-page__glow auth-page__glow--1" />
      <div className="auth-page__glow auth-page__glow--2" />

      <div className="auth-container">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-header__logo">⬡</div>
          <h1 className="auth-header__title">
            LOCAL<span className="auth-header__accent">SHOP</span>
          </h1>
          <p className="auth-header__subtitle">
            {mode === 'select'
              ? 'Choose how you want to use LocalShop'
              : mode === 'login'
              ? `Sign in as ${selectedRole === 'shop_owner' ? 'Shop Owner' : 'Customer'}`
              : `Create your ${selectedRole === 'shop_owner' ? 'Shop Owner' : 'Customer'} account`}
          </p>
        </div>

        {/* Role Selection */}
        {mode === 'select' && (
          <div className="auth-roles" id="role-selection">
            <button
              className="auth-role-card auth-role-card--customer"
              onClick={() => handleRoleSelect('customer')}
              id="role-customer"
            >
              <div className="auth-role-card__icon">🛒</div>
              <div className="auth-role-card__body">
                <h3 className="auth-role-card__title">I&apos;m a Customer</h3>
                <p className="auth-role-card__desc">
                  Browse local shops, discover products, and order with cash on
                  delivery.
                </p>
              </div>
              <div className="auth-role-card__arrow">→</div>
              <div className="auth-role-card__glow" />
            </button>

            <button
              className="auth-role-card auth-role-card--shop"
              onClick={() => handleRoleSelect('shop_owner')}
              id="role-shop-owner"
            >
              <div className="auth-role-card__icon">🏪</div>
              <div className="auth-role-card__body">
                <h3 className="auth-role-card__title">
                  I&apos;m a Shop Owner
                </h3>
                <p className="auth-role-card__desc">
                  List your shop online, manage products, and receive orders
                  from your neighborhood.
                </p>
              </div>
              <div className="auth-role-card__arrow">→</div>
              <div className="auth-role-card__glow" />
            </button>
          </div>
        )}

        {/* Login Form */}
        {mode === 'login' && (
          <div className="auth-form-wrap">
            <div className="auth-role-badge">
              <span className="auth-role-badge__icon">
                {selectedRole === 'shop_owner' ? '🏪' : '🛒'}
              </span>
              <span className="auth-role-badge__label">
                {selectedRole === 'shop_owner' ? 'SHOP OWNER' : 'CUSTOMER'}
              </span>
            </div>

            {success && <div className="form-msg">{success}</div>}

            {/* Google OAuth button */}
            <button
              onClick={handleGoogleSignIn}
              disabled={googleLoading}
              className="google-btn"
              id="google-signin-btn"
            >
              <svg className="google-btn__icon" viewBox="0 0 24 24" width="20" height="20">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span className="google-btn__text">
                {googleLoading ? 'REDIRECTING...' : 'CONTINUE WITH GOOGLE'}
              </span>
            </button>

            <div className="auth-divider">
              <span className="auth-divider__line" />
              <span className="auth-divider__text">OR</span>
              <span className="auth-divider__line" />
            </div>

            <form onSubmit={handleLogin} className="form-group" id="login-form">
              <input
                required
                type="email"
                placeholder="EMAIL ADDRESS"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                className="form-input"
                id="auth-email"
                autoComplete="email"
              />
              <input
                required
                type="password"
                placeholder="PASSWORD"
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
                className="form-input"
                id="auth-password"
                autoComplete="current-password"
              />
              {error && (
                <div className="form-msg form-msg--error">{error}</div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="btn btn--primary"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  opacity: submitting ? 0.5 : 1,
                }}
                id="auth-login-btn"
              >
                {submitting ? 'SIGNING IN...' : 'SIGN IN WITH EMAIL'}
              </button>
            </form>

            <div className="auth-switch">
              <span className="auth-switch__text">
                Don&apos;t have an account?
              </span>
              <button
                onClick={() => {
                  setMode('signup')
                  setError('')
                }}
                className="auth-switch__link"
                id="switch-to-signup"
              >
                CREATE ACCOUNT
              </button>
            </div>

            <button onClick={goBack} className="auth-back" id="auth-back">
              ← CHANGE ROLE
            </button>
          </div>
        )}

        {/* Signup Form */}
        {mode === 'signup' && (
          <div className="auth-form-wrap">
            <div className="auth-role-badge">
              <span className="auth-role-badge__icon">
                {selectedRole === 'shop_owner' ? '🏪' : '🛒'}
              </span>
              <span className="auth-role-badge__label">
                {selectedRole === 'shop_owner' ? 'SHOP OWNER' : 'CUSTOMER'}
              </span>
            </div>

            {/* Google OAuth button */}
            <button
              onClick={handleGoogleSignIn}
              disabled={googleLoading}
              className="google-btn"
              id="google-signup-btn"
            >
              <svg className="google-btn__icon" viewBox="0 0 24 24" width="20" height="20">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span className="google-btn__text">
                {googleLoading ? 'REDIRECTING...' : 'SIGN UP WITH GOOGLE'}
              </span>
            </button>

            <div className="auth-divider">
              <span className="auth-divider__line" />
              <span className="auth-divider__text">OR</span>
              <span className="auth-divider__line" />
            </div>

            <form
              onSubmit={handleSignup}
              className="form-group"
              id="signup-form"
            >
              <input
                required
                type="text"
                placeholder="FULL NAME"
                value={form.fullName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, fullName: e.target.value }))
                }
                className="form-input"
                id="auth-fullname"
                autoComplete="name"
              />
              <input
                type="tel"
                placeholder="PHONE NUMBER (OPTIONAL)"
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
                className="form-input"
                id="auth-phone"
                autoComplete="tel"
              />
              <input
                required
                type="email"
                placeholder="EMAIL ADDRESS"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                className="form-input"
                id="auth-signup-email"
                autoComplete="email"
              />
              <input
                required
                type="password"
                placeholder="PASSWORD (MIN 6 CHARACTERS)"
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
                className="form-input"
                id="auth-signup-password"
                autoComplete="new-password"
              />
              {error && (
                <div className="form-msg form-msg--error">{error}</div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="btn btn--primary"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  opacity: submitting ? 0.5 : 1,
                }}
                id="auth-signup-btn"
              >
                {submitting ? 'CREATING ACCOUNT...' : 'CREATE WITH EMAIL'}
              </button>
            </form>

            <div className="auth-switch">
              <span className="auth-switch__text">
                Already have an account?
              </span>
              <button
                onClick={() => {
                  setMode('login')
                  setError('')
                }}
                className="auth-switch__link"
                id="switch-to-login"
              >
                SIGN IN
              </button>
            </div>

            <button
              onClick={goBack}
              className="auth-back"
              id="auth-back-signup"
            >
              ← CHANGE ROLE
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="auth-footer">
          <Link href="/" className="auth-footer__link">
            ← Continue as guest
          </Link>
        </div>
      </div>
    </div>
  )
}
