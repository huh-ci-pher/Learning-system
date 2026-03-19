import React from 'react'

const sizeMap = {
  xs: { fontSize: '0.68rem', padding: '2px 6px' },
  sm: { fontSize: '0.72rem', padding: '2px 7px' },
  md: { fontSize: '0.75rem', padding: '3px 8px' },
}

const Badge = ({ text, color, bg, size = 'sm', dot = false, style = {} }) => (
  <span style={{
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    background: bg || 'var(--surface-2)',
    color: color || 'var(--text-secondary)',
    borderRadius: 'var(--r-full)',
    fontWeight: 500, letterSpacing: '0.01em', whiteSpace: 'nowrap',
    ...sizeMap[size],
    ...style,
  }}>
    {dot && (
      <span style={{
        width: '5px', height: '5px', borderRadius: '50%',
        background: color || 'var(--text-tertiary)', flexShrink: 0,
      }} />
    )}
    {text}
  </span>
)

export default Badge
