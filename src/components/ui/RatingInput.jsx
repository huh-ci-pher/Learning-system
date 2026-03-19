import React from 'react'

const RatingInput = ({ value = 0, onChange, max = 10, color = 'var(--accent-500)' }) => (
  <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
    {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
      <button
        key={n}
        type="button"
        onClick={() => onChange(n)}
        style={{
          width: '28px', height: '28px',
          border: `1px solid ${n <= value ? color : 'var(--border-default)'}`,
          borderRadius: 'var(--r-sm)',
          background: n <= value ? color : 'var(--surface-1)',
          color: n <= value ? '#fff' : 'var(--text-tertiary)',
          fontSize: '0.7rem', fontWeight: 600,
          fontFamily: 'var(--font-mono)',
          cursor: 'pointer',
          transition: 'all var(--duration) var(--ease)',
        }}
      >
        {n}
      </button>
    ))}
  </div>
)

export default RatingInput
