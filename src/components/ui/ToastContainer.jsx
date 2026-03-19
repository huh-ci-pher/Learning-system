import React from 'react'

const TYPE = {
  success: { bg: 'var(--green-500)',  border: 'var(--green-600)' },
  error:   { bg: 'var(--red-500)',    border: 'var(--red-600)'   },
  info:    { bg: 'var(--accent-500)', border: 'var(--accent-600)'},
  warning: { bg: 'var(--amber-500)',  border: 'var(--amber-600)' },
}

const ToastContainer = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null
  return (
    <div style={{
      position: 'fixed', bottom: '20px', right: '20px', zIndex: 9999,
      display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end',
      pointerEvents: 'none',
    }}>
      {toasts.map((t) => {
        const s = TYPE[t.type] || TYPE.info
        return (
          <div
            key={t.id}
            onClick={() => onDismiss(t.id)}
            style={{
              pointerEvents: 'all', cursor: 'pointer',
              background: s.bg, border: `1px solid ${s.border}`,
              color: '#fff', padding: '9px 16px',
              borderRadius: 'var(--r-lg)',
              fontSize: '0.8375rem', fontWeight: 500,
              boxShadow: 'var(--shadow-md)',
              maxWidth: '320px',
              animation: 'toastSlide 0.2s var(--ease)',
            }}
          >
            {t.message}
          </div>
        )
      })}
      <style>{`
        @keyframes toastSlide {
          from { opacity: 0; transform: translateX(16px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  )
}

export default ToastContainer
