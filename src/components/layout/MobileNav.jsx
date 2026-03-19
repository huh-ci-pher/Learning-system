import React from 'react'
import { NAV_ITEMS } from '../../data/constants.js'

const MobileNav = ({ active, onNav }) => (
  <nav style={{
    position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 200,
    background: 'var(--surface-0)',
    borderTop: '1px solid var(--border-subtle)',
    display: 'flex',
    paddingBottom: 'env(safe-area-inset-bottom)',
  }}>
    {NAV_ITEMS.map((item) => {
      const isActive = active === item.id
      return (
        <button
          key={item.id}
          onClick={() => onNav(item.id)}
          style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: '2px',
            border: 'none', background: 'transparent', cursor: 'pointer',
            padding: '8px 4px',
            color: isActive ? 'var(--accent-500)' : 'var(--text-tertiary)',
            borderTop: isActive ? '2px solid var(--accent-500)' : '2px solid transparent',
          }}
        >
          <span style={{ fontSize: '0.6rem', fontWeight: isActive ? 600 : 400 }}>
            {item.label}
          </span>
        </button>
      )
    })}
  </nav>
)

export default MobileNav
