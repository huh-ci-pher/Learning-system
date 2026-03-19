import React from 'react'

const styles = {
  primary: {
    background: 'var(--accent-500)',
    color: 'var(--text-on-accent)',
    border: '1px solid var(--accent-600)',
  },
  secondary: {
    background: 'var(--surface-2)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-default)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border-subtle)',
  },
  danger: {
    background: 'var(--red-50)',
    color: 'var(--red-600)',
    border: '1px solid var(--red-100)',
  },
  success: {
    background: 'var(--green-50)',
    color: 'var(--green-700)',
    border: '1px solid var(--green-100)',
  },
  outline: {
    background: 'transparent',
    color: 'var(--accent-500)',
    border: '1px solid var(--accent-400)',
  },
}

const sizes = {
  xs: { fontSize: '0.72rem', padding: '4px 9px',   borderRadius: 'var(--r-sm)', gap: '4px' },
  sm: { fontSize: '0.8rem',  padding: '5px 11px',  borderRadius: 'var(--r-md)', gap: '5px' },
  md: { fontSize: '0.875rem',padding: '7px 14px',  borderRadius: 'var(--r-md)', gap: '6px' },
  lg: { fontSize: '0.9375rem',padding: '9px 18px', borderRadius: 'var(--r-lg)', gap: '7px' },
}

const Button = ({
  children, variant = 'secondary', size = 'md',
  fullWidth = false, disabled = false, onClick, style = {}, type = 'button',
}) => {
  const s = styles[variant] || styles.secondary
  const z = sizes[size]  || sizes.md
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--font-sans)', fontWeight: 500, lineHeight: 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        width: fullWidth ? '100%' : 'auto',
        transition: 'opacity var(--duration), background var(--duration), transform 80ms',
        whiteSpace: 'nowrap',
        ...s, ...z, ...style,
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.opacity = '0.82' }}
      onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.opacity = '1' }}
      onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = 'scale(0.975)' }}
      onMouseUp={(e)   => { if (!disabled) e.currentTarget.style.transform = 'scale(1)' }}
    >
      {children}
    </button>
  )
}

export default Button
