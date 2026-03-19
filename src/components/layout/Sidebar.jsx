import React from 'react'
import { NAV_ITEMS } from '../../data/constants.js'
import { getCurrentLevel, getLevelProgress, getXpToNext } from '../../utils/xpUtils.js'
import ProgressBar from '../ui/ProgressBar.jsx'

const Sidebar = ({ active, onNav, xp, streak, theme, onToggleTheme }) => {
  const level = getCurrentLevel(xp)
  const progress = getLevelProgress(xp)
  const toNext = getXpToNext(xp)

  return (
    <aside style={{
      width: 'var(--sidebar-w)',
      minHeight: '100vh',
      background: 'var(--surface-0)',
      borderRight: '1px solid var(--border-subtle)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      top: 0, left: 0, zIndex: 100,
    }}>
      {/* Brand */}
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
          <div style={{
            width: '30px', height: '30px',
            background: 'var(--accent-500)',
            borderRadius: 'var(--r-md)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', flexShrink: 0,
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              DevOS
            </div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', marginTop: '-1px', letterSpacing: '0.03em' }}>
              Career Platform
            </div>
          </div>
        </div>
      </div>

      {/* Level summary */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--surface-1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>
            Level {level.id} · {level.name}
          </span>
          <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: level.color }}>
            {xp.toLocaleString()}
          </span>
        </div>
        <ProgressBar value={progress} max={100} color={level.color} height={3} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>
            {streak}d streak
          </span>
          {toNext > 0 && (
            <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>
              {toNext.toLocaleString()} to next
            </span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '8px' }}>
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              style={{
                display: 'flex', alignItems: 'center',
                width: '100%', padding: '8px 10px',
                borderRadius: 'var(--r-md)', border: 'none',
                background: isActive ? 'var(--accent-50)' : 'transparent',
                color: isActive ? 'var(--accent-500)' : 'var(--text-secondary)',
                fontWeight: isActive ? 600 : 400,
                fontSize: '0.8375rem', cursor: 'pointer', marginBottom: '1px',
                textAlign: 'left',
                transition: 'background var(--duration), color var(--duration)',
              }}
              onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'var(--surface-2)' }}
              onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
            >
              <span style={{ flex: 1 }}>{item.label}</span>
              {isActive && (
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--accent-500)', flexShrink: 0 }} />
              )}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border-subtle)' }}>
        <button
          onClick={onToggleTheme}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            width: '100%', padding: '7px 10px',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--r-md)',
            background: 'transparent', cursor: 'pointer',
            fontSize: '0.8rem', color: 'var(--text-tertiary)', fontWeight: 500,
          }}
        >
          <span style={{ fontSize: '13px' }}>{theme === 'dark' ? '○' : '●'}</span>
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
