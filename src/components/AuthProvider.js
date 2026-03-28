'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Fetch the profile from the profiles table
  async function fetchProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (data && !error) {
      setProfile(data)
    }
    return data
  }

  // Ensure profile exists (for OAuth users who don't have one yet)
  async function ensureProfile(user, role) {
    const existing = await fetchProfile(user.id)
    if (existing) return existing

    // Create profile for OAuth user
    const fullName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split('@')[0] ||
      'User'
    const avatarUrl = user.user_metadata?.avatar_url || null
    const phone = user.user_metadata?.phone || null

    const { data, error } = await supabase
      .from('profiles')
      .insert([
        {
          id: user.id,
          role: role || 'customer',
          full_name: fullName,
          phone,
          avatar_url: avatarUrl,
        },
      ])
      .select()
      .single()

    if (data && !error) {
      setProfile(data)
      return data
    }

    // If insert fails (maybe race condition), try fetching again
    return await fetchProfile(user.id)
  }

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s)
      if (s?.user) {
        fetchProfile(s.user.id).then(() => setLoading(false))
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, s) => {
      setSession(s)
      if (s?.user) {
        await fetchProfile(s.user.id)
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Sign up with email/password + role
  async function signUp({ email, password, fullName, phone, role }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role },
      },
    })
    if (error) return { error }

    // Insert into profiles table
    if (data.user) {
      const { error: profileError } = await supabase.from('profiles').insert([
        {
          id: data.user.id,
          role,
          full_name: fullName,
          phone: phone || null,
        },
      ])
      if (profileError) return { error: profileError }
      await fetchProfile(data.user.id)
    }

    return { data }
  }

  // Sign in with email/password
  async function signIn({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) return { error }
    if (data.user) {
      await fetchProfile(data.user.id)
    }
    return { data }
  }

  // Sign in with Google OAuth
  async function signInWithGoogle(selectedRole) {
    // Store the selected role in localStorage so we can use it after redirect
    if (selectedRole) {
      localStorage.setItem('localshop_pending_role', selectedRole)
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    })

    if (error) return { error }
    return { data: true }
  }

  // Sign out
  async function signOut() {
    await supabase.auth.signOut()
    setSession(null)
    setProfile(null)
  }

  const user = session?.user ?? null
  const role = profile?.role ?? null
  const isShopOwner = role === 'shop_owner'
  const isCustomer = role === 'customer'
  const isAuthenticated = !!user

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        role,
        isShopOwner,
        isCustomer,
        isAuthenticated,
        loading,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        fetchProfile,
        ensureProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
