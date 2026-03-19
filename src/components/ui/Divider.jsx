import React from 'react'

const Divider = ({ margin = '12px 0', label }) => (
  <div style={{ margin, display: 'flex', alignItems: 'center', gap: '10px' }}>
    <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
    {label && (
      <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
        {label}
      </span>
    )}
    {label && <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />}
  </div>
)

export default Divider
