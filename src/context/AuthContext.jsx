import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, isSupabaseEnabled } from '../lib/supabase.js'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null)   // Supabase auth user
  const [profile, setProfile] = useState(null)   // profiles row
  const [loading, setLoading] = useState(true)   // resolving session
  const [error,   setError]   = useState(null)

  // ── Load profile from DB ────────────────────────────────────
  const loadProfile = useCallback(async (authUser) => {
    if (!authUser || !isSupabaseEnabled) return
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single()
      if (!error && data) {
        setProfile({
          id:          data.id,
          email:       data.email,
          displayName: data.display_name,
          avatarUrl:   data.avatar_url,
          xp:          data.xp ?? 0,
          streak:      data.streak ?? 0,
          lastActive:  data.last_active,
          theme:       data.theme ?? 'light',
        })
      }
    } catch (err) {
      console.error('[Auth] loadProfile failed:', err)
    }
  }, [])

  // ── Initialise: check existing session ─────────────────────
  useEffect(() => {
    if (!isSupabaseEnabled) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) loadProfile(session.user)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) loadProfile(session.user)
      else setProfile(null)
    })

    return () => subscription.unsubscribe()
  }, [loadProfile])

  // ── Auth actions ────────────────────────────────────────────
  const signInWithGoogle = useCallback(async () => {
    if (!isSupabaseEnabled) return
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    })
    if (error) { setError(error.message); throw error }
  }, [])

  const signInWithEmail = useCallback(async (email, password) => {
    if (!isSupabaseEnabled) return
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); throw error }
  }, [])

  const signUpWithEmail = useCallback(async (email, password) => {
    if (!isSupabaseEnabled) return
    setError(null)

    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) { setError(error.message); throw error }

    // If email confirmation is off, Supabase returns a session immediately.
    // If no session came back, try signing in straight away anyway.
    if (!data.session) {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) {
        throw Object.assign(new Error('Please confirm your email then sign in.'), { needsConfirmation: true })
      }
    }
  }, [])

  const signOut = useCallback(async () => {
    if (!isSupabaseEnabled) return
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }, [])

  const refreshProfile = useCallback(() => loadProfile(user), [user, loadProfile])

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      error,
      isAuthenticated: !!user,
      isSupabaseEnabled,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
