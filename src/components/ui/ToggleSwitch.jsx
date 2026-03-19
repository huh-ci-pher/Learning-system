import React from 'react'

const ToggleSwitch = ({ checked, onChange, label, color = 'var(--accent-500)' }) => (
  <label style={{
    display: 'flex', alignItems: 'center', gap: '10px',
    cursor: 'pointer', userSelect: 'none',
  }}>
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: '34px', height: '18px', borderRadius: '9px',
        background: checked ? color : 'var(--surface-3)',
        border: `1px solid ${checked ? color : 'var(--border-default)'}`,
        position: 'relative', flexShrink: 0,
        transition: 'background var(--duration), border-color var(--duration)',
      }}
    >
      <span style={{
        position: 'absolute', top: '2px',
        left: checked ? '15px' : '2px',
        width: '12px', height: '12px', borderRadius: '50%',
        background: checked ? '#fff' : 'var(--text-tertiary)',
        transition: 'left var(--duration) var(--ease)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
      }} />
    </div>
    {label && (
      <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{label}</span>
    )}
  </label>
)

export default ToggleSwitch
