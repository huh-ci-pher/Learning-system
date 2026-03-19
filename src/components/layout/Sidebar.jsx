import React, { useState } from 'react'
import { NAV_ITEMS } from '../../data/constants.js'
import { getCurrentLevel, getLevelProgress, getXpToNext } from '../../utils/xpUtils.js'
import ProgressBar from '../ui/ProgressBar.jsx'

const Sidebar = ({ active, onNav, xp, streak, theme, onToggleTheme, user, profile, onSignOut, useSupabase }) => {
  const level    = getCurrentLevel(xp)
  const progress = getLevelProgress(xp)
  const toNext   = getXpToNext(xp)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const displayName = profile?.displayName || user?.email?.split('@')[0] || 'Developer'
  const avatarUrl   = profile?.avatarUrl || null

  return (
    <aside style={{
      width: 'var(--sidebar-w)', minHeight: '100vh',
      background: 'var(--surface-0)',
      borderRight: '1px solid var(--border-subtle)',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, zIndex: 100,
    }}>
      {/* ── Brand ── */}
      <div style={{ padding: '16px 14px 12px', borderBottom: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: 'var(--r-md)',
            background: 'var(--accent-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              DevOS
            </div>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-tertiary)', letterSpacing: '0.04em', marginTop: '-1px' }}>
              Career Platform
            </div>
          </div>
          {useSupabase && (
            <div title="Cloud sync active" style={{ marginLeft: 'auto', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green-500)', flexShrink: 0 }} />
          )}
        </div>
      </div>

      {/* ── Level / XP summary ── */}
      <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--surface-1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>
            Lv.{level.id} {level.name}
          </span>
          <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: level.color }}>
            {xp.toLocaleString()} XP
          </span>
        </div>
        <ProgressBar value={progress} max={100} color={level.color} height={3} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
          <span style={{ fontSize: '0.62rem', color: 'var(--text-tertiary)' }}>🔥 {streak}d streak</span>
          {toNext > 0 && (
            <span style={{ fontSize: '0.62rem', color: 'var(--text-tertiary)' }}>{toNext.toLocaleString()} to next</span>
          )}
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, padding: '6px' }}>
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              style={{
                display: 'flex', alignItems: 'center', width: '100%',
                padding: '8px 10px', borderRadius: 'var(--r-md)', border: 'none',
                background: isActive ? 'var(--accent-50)' : 'transparent',
                color: isActive ? 'var(--accent-600)' : 'var(--text-secondary)',
                fontWeight: isActive ? 600 : 400, fontSize: '0.8125rem',
                cursor: 'pointer', marginBottom: '1px', textAlign: 'left',
                transition: 'background var(--duration), color var(--duration)',
              }}
              onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'var(--surface-2)' }}
              onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
            >
              <span style={{ flex: 1 }}>{item.label}</span>
              {isActive && (
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-500)' }} />
              )}
            </button>
          )
        })}
      </nav>

      {/* ── Footer: user + settings ── */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            width: '100%', padding: '6px 10px',
            border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-md)',
            background: 'transparent', cursor: 'pointer',
            fontSize: '0.78rem', color: 'var(--text-tertiary)', fontWeight: 500,
          }}
        >
          <span style={{ fontSize: '12px' }}>{theme === 'dark' ? '○' : '●'}</span>
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>

        {/* User row */}
        {user && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowUserMenu((v) => !v)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                width: '100%', padding: '6px 10px',
                border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-md)',
                background: 'transparent', cursor: 'pointer', textAlign: 'left',
              }}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" style={{ width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0 }} />
              ) : (
                <div style={{
                  width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                  background: 'var(--accent-100)', color: 'var(--accent-600)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.6rem', fontWeight: 800,
                }}>
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <span style={{ flex: 1, fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                {displayName}
              </span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>▲</span>
            </button>

            {showUserMenu && (
              <div style={{
                position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: '4px',
                background: 'var(--surface-0)', border: '1px solid var(--border-default)',
                borderRadius: 'var(--r-md)', boxShadow: 'var(--shadow-md)', overflow: 'hidden',
              }}>
                <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-primary)' }}>{displayName}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', marginTop: '1px' }}>{user.email}</div>
                </div>
                <button
                  onClick={() => { setShowUserMenu(false); onSignOut() }}
                  style={{
                    display: 'block', width: '100%', padding: '8px 12px', textAlign: 'left',
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: '0.78rem', color: 'var(--red-600)',
                  }}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}

export default Sidebar
