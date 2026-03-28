'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import { supabase } from '@/lib/supabase'

export default function AuthCallbackPage() {
  const router = useRouter()
  const { ensureProfile } = useAuth()
  const [status, setStatus] = useState('AUTHENTICATING...')
  const [error, setError] = useState(null)

  useEffect(() => {
    async function handleCallback() {
      try {
        // Supabase automatically handles the token exchange from the URL hash
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession()

        if (sessionError) {
          setError(sessionError.message)
          return
        }

        if (!session?.user) {
          // Session might not be ready yet — wait for auth state change
          const {
            data: { subscription },
          } = supabase.auth.onAuthStateChange(async (event, s) => {
            if (event === 'SIGNED_IN' && s?.user) {
              subscription.unsubscribe()
              await processUser(s.user)
            }
          })

          // Timeout after 10 seconds
          setTimeout(() => {
            subscription.unsubscribe()
            setError('Authentication timed out. Please try again.')
          }, 10000)
          return
        }

        await processUser(session.user)
      } catch (err) {
        console.error('Auth callback error:', err)
        setError('Something went wrong during authentication.')
      }
    }

    async function processUser(user) {
      setStatus('SETTING UP YOUR ACCOUNT...')

      // Get the role stored before the OAuth redirect
      const pendingRole =
        localStorage.getItem('localshop_pending_role') || 'customer'

      // Ensure profile exists (creates one if this is a new OAuth user)
      const profile = await ensureProfile(user, pendingRole)

      // Clean up
      localStorage.removeItem('localshop_pending_role')

      setStatus('REDIRECTING...')

      // Redirect based on role
      const role = profile?.role || pendingRole
      if (role === 'shop_owner') {
        router.replace('/admin')
      } else {
        router.replace('/')
      }
    }

    handleCallback()
  }, [router, ensureProfile])

  return (
    <div className="auth-page">
      <div className="auth-page__glow auth-page__glow--1" />
      <div className="auth-page__glow auth-page__glow--2" />

      <div className="auth-container" style={{ textAlign: 'center' }}>
        <div className="auth-header__logo">⬡</div>

        {error ? (
          <>
            <div
              className="form-msg form-msg--error"
              style={{ marginBottom: 'var(--sp-6)' }}
            >
              {error}
            </div>
            <a href="/auth" className="btn btn--primary">
              TRY AGAIN
            </a>
          </>
        ) : (
          <div className="auth-loading">
            <div className="auth-loading__spinner" />
            <p className="auth-loading__text">{status}</p>
          </div>
        )}
      </div>
    </div>
  )
}
