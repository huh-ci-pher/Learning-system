import React from 'react'

const Card = ({ children, style = {}, padding = '16px 18px', noBorder = false }) => (
  <div style={{
    background: 'var(--surface-0)',
    border: noBorder ? 'none' : '1px solid var(--border-subtle)',
    borderRadius: 'var(--r-lg)',
    padding,
    ...style,
  }}>
    {children}
  </div>
)

export const SectionHeader = ({ title, subtitle, action, tight = false }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: tight ? '10px' : '14px', gap: '8px',
  }}>
    <div>
      <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
        {title}
      </h3>
      {subtitle && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>{subtitle}</p>
      )}
    </div>
    {action && <div style={{ flexShrink: 0 }}>{action}</div>}
  </div>
)

export default Card
