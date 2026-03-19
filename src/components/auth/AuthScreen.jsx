import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'

const AuthScreen = () => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, error, isSupabaseEnabled } = useAuth()
  const [mode,     setMode]     = useState('signin') // 'signin' | 'signup'
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [localErr, setLocalErr] = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [success,  setSuccess]  = useState(null)

  const handleEmailAuth = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) { setLocalErr('Email and password are required.'); return }
    if (password.length < 6) { setLocalErr('Password must be at least 6 characters.'); return }
    setLoading(true)
    setLocalErr(null)
    try {
      if (mode === 'signup') {
        await signUpWithEmail(email, password)
        // If signUpWithEmail didn't throw, the user is now signed in automatically
        // (auth state change handled by onAuthStateChange in AuthContext)
      } else {
        await signInWithEmail(email, password)
      }
    } catch (err) {
      if (err.needsConfirmation) {
        setSuccess('Account created! Please check your email to confirm, then sign in.')
      } else if (err.message?.includes('Email not confirmed')) {
        setLocalErr('Please confirm your email first, or ask your admin to disable email confirmation in Supabase.')
      } else {
        setLocalErr(err.message || 'Authentication failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setLoading(true)
    setLocalErr(null)
    try { await signInWithGoogle() } catch (err) { setLocalErr(err.message) }
    finally { setLoading(false) }
  }

  const displayError = localErr || error

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--surface-base)', padding: '24px',
    }}>
      <div style={{
        width: '100%', maxWidth: '400px',
        display: 'flex', flexDirection: 'column', gap: '0',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: 'var(--r-lg)',
            background: 'var(--accent-500)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            DevOS
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
            Your personal learning operating system
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface-0)', border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--r-xl)', padding: '28px 28px',
        }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)' }}>
            {mode === 'signin' ? 'Sign in to your account' : 'Create your account'}
          </h2>

          {success ? (
            <div style={{ padding: '12px 14px', background: 'var(--green-50)', border: '1px solid var(--green-100)', borderRadius: 'var(--r-md)', fontSize: '0.875rem', color: 'var(--green-600)', lineHeight: 1.5 }}>
              {success}
            </div>
          ) : (
            <>
              {/* Google OAuth */}
              {isSupabaseEnabled && (
                <>
                  <button
                    onClick={handleGoogle}
                    disabled={loading}
                    style={{
                      width: '100%', padding: '10px 16px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                      border: '1px solid var(--border-default)', borderRadius: 'var(--r-md)',
                      background: 'var(--surface-0)', cursor: loading ? 'not-allowed' : 'pointer',
                      fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)',
                      transition: 'background var(--duration)',
                      opacity: loading ? 0.6 : 1,
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continue with Google
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '18px 0' }}>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>or</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
                  </div>
                </>
              )}

              {/* Email/password form */}
              {isSupabaseEnabled ? (
                <form onSubmit={handleEmailAuth} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
                      Email address
                    </label>
                    <input
                      type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com" required autoComplete="email"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
                      Password
                    </label>
                    <input
                      type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters" required autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    />
                  </div>

                  {displayError && (
                    <div style={{ padding: '9px 12px', background: 'var(--red-50)', border: '1px solid var(--red-100)', borderRadius: 'var(--r-md)', fontSize: '0.8rem', color: 'var(--red-600)' }}>
                      {displayError}
                    </div>
                  )}

                  <button
                    type="submit" disabled={loading}
                    style={{
                      width: '100%', padding: '10px 16px', marginTop: '4px',
                      background: 'var(--accent-500)', color: '#fff',
                      border: 'none', borderRadius: 'var(--r-md)',
                      fontSize: '0.875rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                      opacity: loading ? 0.6 : 1, transition: 'opacity var(--duration)',
                    }}
                  >
                    {loading ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
                  </button>
                </form>
              ) : (
                // No Supabase — show local-mode notice
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <div style={{ padding: '12px 14px', background: 'var(--amber-50)', border: '1px solid var(--amber-100)', borderRadius: 'var(--r-md)', fontSize: '0.8125rem', color: 'var(--amber-600)', marginBottom: '16px', textAlign: 'left', lineHeight: 1.5 }}>
                    <strong>Local mode:</strong> Supabase is not configured. Your data will be saved in the browser only.
                    Add <code style={{ background: 'var(--surface-2)', padding: '1px 4px', borderRadius: 3 }}>VITE_SUPABASE_URL</code> and{' '}
                    <code style={{ background: 'var(--surface-2)', padding: '1px 4px', borderRadius: 3 }}>VITE_SUPABASE_ANON_KEY</code> to enable cloud sync.
                  </div>
                  <button
                    onClick={() => window.location.reload()}
                    style={{
                      width: '100%', padding: '10px 16px',
                      background: 'var(--accent-500)', color: '#fff',
                      border: 'none', borderRadius: 'var(--r-md)',
                      fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer',
                    }}
                  >
                    Continue in local mode
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Mode toggle */}
        {isSupabaseEnabled && !success && (
          <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>
            {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setLocalErr(null) }}
              style={{ color: 'var(--accent-500)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8125rem' }}
            >
              {mode === 'signin' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        )}

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  )
}

export default AuthScreen
