import React, { useEffect } from 'react'

const Modal = ({ isOpen, onClose, title, children, width = '500px' }) => {
  useEffect(() => {
    if (!isOpen) return
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 500,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--surface-0)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--r-xl)',
          width: '100%', maxWidth: width, maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)',
          position: 'sticky', top: 0, background: 'var(--surface-0)', zIndex: 1,
        }}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>{title}</h2>
          <button
            onClick={onClose}
            style={{
              width: '26px', height: '26px', borderRadius: 'var(--r-md)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--surface-1)',
              color: 'var(--text-secondary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem', cursor: 'pointer',
            }}
          >✕</button>
        </div>
        <div style={{ padding: '18px' }}>{children}</div>
      </div>
    </div>
  )
}

export default Modal
