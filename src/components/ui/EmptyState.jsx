import React from 'react'

const EmptyState = ({ icon, title, subtitle, action }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', padding: '40px 24px', textAlign: 'center', gap: '8px',
  }}>
    {icon && (
      <div style={{ fontSize: '1.75rem', marginBottom: '4px', opacity: 0.5 }}>{icon}</div>
    )}
    <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{title}</p>
    {subtitle && (
      <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', maxWidth: '260px', lineHeight: 1.5 }}>{subtitle}</p>
    )}
    {action && <div style={{ marginTop: '10px' }}>{action}</div>}
  </div>
)

export default EmptyState
