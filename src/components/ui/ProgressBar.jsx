import React from 'react'

const ProgressBar = ({ value = 0, max = 100, color = 'var(--accent-500)', height = 6, label = false }) => {
  const pct = Math.min(Math.round((value / (max || 1)) * 100), 100)
  return (
    <div>
      <div style={{ background: 'var(--surface-3)', borderRadius: 'var(--r-full)', height, overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%',
          background: color, borderRadius: 'var(--r-full)',
          transition: 'width 0.45s var(--ease)',
        }} />
      </div>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>{pct}%</span>
        </div>
      )}
    </div>
  )
}

export default ProgressBar
