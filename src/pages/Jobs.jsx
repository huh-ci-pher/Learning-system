import React, { useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import Modal from '../components/ui/Modal.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import PageShell from '../components/layout/PageShell.jsx'
import { JOB_STATUSES, JOB_STATUS_META } from '../data/constants.js'
import { formatDate, today } from '../utils/dateUtils.js'

const L = { display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }

const blank = { company: '', role: '', dateApplied: today(), status: 'Applied', notes: '' }

const JobForm = ({ initial, onSave, onCancel }) => {
  const [f, setF] = useState(initial || blank)
  const s = (k, v) => setF((p) => ({ ...p, [k]: v }))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div><label style={L}>Company *</label>
        <input value={f.company} onChange={(e) => s('company', e.target.value)} placeholder="Company name" autoFocus />
      </div>
      <div><label style={L}>Role *</label>
        <input value={f.role} onChange={(e) => s('role', e.target.value)} placeholder="e.g. Java Backend Developer" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div><label style={L}>Date Applied</label>
          <input type="date" value={f.dateApplied} onChange={(e) => s('dateApplied', e.target.value)} />
        </div>
        <div><label style={L}>Status</label>
          <select value={f.status} onChange={(e) => s('status', e.target.value)}>
            {JOB_STATUSES.map((st) => <option key={st}>{st}</option>)}
          </select>
        </div>
      </div>
      <div><label style={L}>Notes</label>
        <textarea value={f.notes} onChange={(e) => s('notes', e.target.value)} placeholder="Round details, follow-up dates, contacts…" rows={2} />
      </div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" disabled={!f.company.trim() || !f.role.trim()} onClick={() => onSave(f)}>Save</Button>
      </div>
    </div>
  )
}

const STATUS_PIPELINE = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected']

const Jobs = ({ state, onAdd, onUpdate, onDelete }) => {
  const [filterStatus, setFilterStatus] = useState('All')
  const [modal, setModal] = useState(null)
  const [confirmId, setConfirmId] = useState(null)

  const counts = { All: state.jobs.length }
  JOB_STATUSES.forEach((s) => { counts[s] = state.jobs.filter((j) => j.status === s).length })

  const filtered = filterStatus === 'All'
    ? [...state.jobs].sort((a, b) => STATUS_PIPELINE.indexOf(a.status) - STATUS_PIPELINE.indexOf(b.status))
    : state.jobs.filter((j) => j.status === filterStatus)

  const handleSave = (form) => {
    if (modal === 'add') onAdd(form)
    else onUpdate(modal.id, form)
    setModal(null)
  }

  return (
    <PageShell
      title="Career Tracker"
      subtitle="Manage your job applications"
      action={<Button variant="primary" onClick={() => setModal('add')}>+ Add Application</Button>}
    >
      {/* Pipeline stats */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {[
          { label: 'Applied',   val: counts['Applied']   || 0, color: JOB_STATUS_META['Applied'].color   },
          { label: 'Interview', val: counts['Interview'] || 0, color: JOB_STATUS_META['Interview'].color },
          { label: 'Offer',     val: counts['Offer']     || 0, color: JOB_STATUS_META['Offer'].color     },
          { label: 'Rejected',  val: counts['Rejected']  || 0, color: JOB_STATUS_META['Rejected'].color  },
        ].map((s) => (
          <StatCard key={s.label} label={s.label} value={s.val} color={s.color} />
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
        {['All', ...JOB_STATUSES].map((f) => {
          const meta = JOB_STATUS_META[f]
          const active = filterStatus === f
          return (
            <button key={f} onClick={() => setFilterStatus(f)} style={{
              padding: '4px 11px', borderRadius: 'var(--r-full)',
              border: `1px solid ${active ? (meta?.color || 'var(--accent-500)') : 'var(--border-subtle)'}`,
              background: active ? (meta?.bg || 'var(--accent-50)') : 'var(--surface-0)',
              color: active ? (meta?.color || 'var(--accent-500)') : 'var(--text-tertiary)',
              fontSize: '0.78rem', fontWeight: active ? 600 : 400, cursor: 'pointer',
            }}>
              {f} ({counts[f] ?? 0})
            </button>
          )
        })}
      </div>

      {/* Jobs list */}
      {filtered.length === 0 ? (
        <EmptyState icon="💼" title="No applications" subtitle="Start adding job applications to track your pipeline."
          action={<Button variant="primary" size="sm" onClick={() => setModal('add')}>+ Add Application</Button>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filtered.map((job) => {
            const meta = JOB_STATUS_META[job.status] || {}
            return (
              <div key={job.id} style={{
                background: 'var(--surface-0)',
                border: '1px solid var(--border-subtle)',
                borderLeft: `3px solid ${meta.color || 'var(--border-default)'}`,
                borderRadius: 'var(--r-md)',
                padding: '12px 14px',
                display: 'flex', gap: '12px', alignItems: 'flex-start',
              }}>
                {/* Avatar */}
                <div style={{
                  width: '36px', height: '36px', flexShrink: 0,
                  background: meta.bg || 'var(--surface-2)',
                  borderRadius: 'var(--r-md)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.72rem', fontWeight: 700, color: meta.color,
                  fontFamily: 'var(--font-mono)',
                }}>
                  {job.company.slice(0, 2).toUpperCase()}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                    <div>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{job.company}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '8px' }}>{job.role}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <Badge text={job.status} color={meta.color} bg={meta.bg} dot />
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>Applied {formatDate(job.dateApplied)}</span>
                  </div>
                  {job.notes && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '5px', fontStyle: 'italic' }}>{job.notes}</p>
                  )}

                  {/* Status quick-change */}
                  <div style={{ display: 'flex', gap: '4px', marginTop: '8px', flexWrap: 'wrap' }}>
                    {JOB_STATUSES.map((st) => {
                      const m = JOB_STATUS_META[st]
                      const active = st === job.status
                      return (
                        <button key={st} onClick={() => onUpdate(job.id, { status: st })} style={{
                          padding: '2px 9px', borderRadius: 'var(--r-full)',
                          border: `1px solid ${active ? m.color : 'var(--border-subtle)'}`,
                          background: active ? m.bg : 'transparent',
                          color: active ? m.color : 'var(--text-tertiary)',
                          fontSize: '0.7rem', fontWeight: active ? 600 : 400, cursor: 'pointer',
                        }}>
                          {st}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                  <button onClick={() => setModal(job)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: '3px 5px', fontSize: '0.8rem' }}>✎</button>
                  <button onClick={() => setConfirmId(job.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: '3px 5px', fontSize: '0.8rem' }}>✕</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'add' ? 'Add Application' : 'Edit Application'}>
        {modal && <JobForm initial={modal === 'add' ? blank : modal} onSave={handleSave} onCancel={() => setModal(null)} />}
      </Modal>
      <Modal isOpen={!!confirmId} onClose={() => setConfirmId(null)} title="Remove Application" width="360px">
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Remove this application from tracking?</p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setConfirmId(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => { onDelete(confirmId); setConfirmId(null) }}>Remove</Button>
        </div>
      </Modal>
    </PageShell>
  )
}

export default Jobs
