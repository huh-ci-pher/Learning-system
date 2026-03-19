import React from 'react'

const StatCard = ({ label, value, sub, color = 'var(--accent-500)', delta }) => (
  <div style={{
    background: 'var(--surface-0)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--r-lg)',
    padding: '14px 16px',
    flex: 1, minWidth: '110px',
  }}>
    <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
      {label}
    </div>
    <div style={{ fontSize: '1.5rem', fontWeight: 700, color, fontFamily: 'var(--font-mono)', lineHeight: 1.1 }}>
      {value}
    </div>
    {sub && <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>{sub}</div>}
    {delta !== undefined && (
      <div style={{ fontSize: '0.72rem', fontWeight: 600, marginTop: '4px', color: delta >= 0 ? 'var(--green-500)' : 'var(--red-500)' }}>
        {delta >= 0 ? '↑' : '↓'} {Math.abs(delta)}%
      </div>
    )}
  </div>
)

export default StatCard
