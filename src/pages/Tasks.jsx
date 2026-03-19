import React, { useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import Modal from '../components/ui/Modal.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import PageShell from '../components/layout/PageShell.jsx'
import { TASK_CATEGORIES, TASK_PRIORITIES, TASK_STATUSES, CATEGORY_META, PRIORITY_META, STATUS_META } from '../data/constants.js'
import { formatDate, isOverdue, today } from '../utils/dateUtils.js'

const L = { display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }

const blankForm = { title: '', category: 'Learning', priority: 'Medium', status: 'Pending', deadline: '', xpReward: 60, notes: '' }

const TaskForm = ({ initial, onSave, onCancel }) => {
  const [f, setF] = useState(initial || blankForm)
  const s = (k, v) => setF((p) => ({ ...p, [k]: v }))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div>
        <label style={L}>Title *</label>
        <input value={f.title} onChange={(e) => s('title', e.target.value)} placeholder="Describe the task" autoFocus />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div><label style={L}>Category</label>
          <select value={f.category} onChange={(e) => s('category', e.target.value)}>
            {TASK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div><label style={L}>Priority</label>
          <select value={f.priority} onChange={(e) => s('priority', e.target.value)}>
            {TASK_PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div><label style={L}>Status</label>
          <select value={f.status} onChange={(e) => s('status', e.target.value)}>
            {TASK_STATUSES.map((st) => <option key={st}>{st}</option>)}
          </select>
        </div>
        <div><label style={L}>XP Reward</label>
          <input type="number" min="0" max="500" step="10" value={f.xpReward} onChange={(e) => s('xpReward', parseInt(e.target.value) || 0)} />
        </div>
      </div>
      <div><label style={L}>Deadline</label>
        <input type="date" value={f.deadline} onChange={(e) => s('deadline', e.target.value)} />
      </div>
      <div><label style={L}>Notes</label>
        <textarea value={f.notes} onChange={(e) => s('notes', e.target.value)} placeholder="Optional context…" rows={2} />
      </div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" disabled={!f.title.trim()} onClick={() => onSave(f)}>Save</Button>
      </div>
    </div>
  )
}

const FILTERS = ['All', ...TASK_CATEGORIES, 'Done']

const Tasks = ({ state, onComplete, onAdd, onUpdate, onDelete }) => {
  const [filter, setFilter]     = useState('All')
  const [modal, setModal]       = useState(null) // null | 'add' | task object
  const [confirmId, setConfirmId] = useState(null)

  const filtered = state.tasks.filter((t) => {
    if (filter === 'All')  return true
    if (filter === 'Done') return t.status === 'Done'
    return t.category === filter
  })

  const counts = {}
  FILTERS.forEach((f) => {
    counts[f] = f === 'All' ? state.tasks.length
              : f === 'Done' ? state.tasks.filter((t) => t.status === 'Done').length
              : state.tasks.filter((t) => t.category === f).length
  })

  const handleSave = (form) => {
    if (modal === 'add') onAdd(form)
    else onUpdate(modal.id, form)
    setModal(null)
  }

  const doneCount = state.tasks.filter((t) => t.status === 'Done').length

  return (
    <PageShell
      title="Tasks"
      subtitle={`${doneCount} of ${state.tasks.length} completed`}
      action={<Button variant="primary" onClick={() => setModal('add')}>+ Add Task</Button>}
    >
      {/* Filters */}
      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
        {FILTERS.map((f) => {
          const meta = CATEGORY_META[f]
          const active = filter === f
          return (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '4px 11px', borderRadius: 'var(--r-full)',
              border: `1px solid ${active ? (meta?.color || 'var(--accent-500)') : 'var(--border-subtle)'}`,
              background: active ? (meta?.bg || 'var(--accent-50)') : 'var(--surface-0)',
              color: active ? (meta?.color || 'var(--accent-500)') : 'var(--text-tertiary)',
              fontSize: '0.78rem', fontWeight: active ? 600 : 400, cursor: 'pointer',
              transition: 'all var(--duration)',
            }}>
              {f} <span style={{ opacity: 0.65 }}>({counts[f]})</span>
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="✓" title="No tasks" subtitle={filter === 'All' ? 'Add your first task.' : `No ${filter} tasks.`}
          action={<Button variant="primary" size="sm" onClick={() => setModal('add')}>+ Add Task</Button>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {filtered.map((t) => {
            const cat   = CATEGORY_META[t.category] || {}
            const pri   = PRIORITY_META[t.priority] || {}
            const sta   = STATUS_META[t.status] || {}
            const over  = t.status !== 'Done' && isOverdue(t.deadline)
            const isDone = t.status === 'Done'
            return (
              <div key={t.id} style={{
                display: 'flex', alignItems: 'flex-start', gap: '10px',
                padding: '11px 13px',
                background: 'var(--surface-0)',
                border: `1px solid ${over ? 'var(--red-100)' : 'var(--border-subtle)'}`,
                borderRadius: 'var(--r-md)',
                opacity: isDone ? 0.6 : 1,
                transition: 'opacity var(--duration)',
              }}>
                {/* Checkbox */}
                <button onClick={() => !isDone && onComplete(t.id)} disabled={isDone}
                  style={{
                    width: '17px', height: '17px', marginTop: '2px', flexShrink: 0,
                    borderRadius: '4px',
                    border: isDone ? 'none' : '1.5px solid var(--border-strong)',
                    background: isDone ? 'var(--green-500)' : 'transparent',
                    cursor: isDone ? 'default' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                  {isDone && <span style={{ color: '#fff', fontSize: '9px', fontWeight: 800 }}>✓</span>}
                </button>

                {/* Body */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontSize: '0.875rem', fontWeight: 500,
                    color: 'var(--text-primary)',
                    textDecoration: isDone ? 'line-through' : 'none',
                    marginBottom: '4px',
                  }}>{t.title}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                    <Badge text={t.category} color={cat.color} bg={cat.bg} dot />
                    <Badge text={t.priority} color={pri.color} bg={pri.bg} />
                    <Badge text={t.status}   color={sta.color} bg={sta.bg} />
                    {over && <Badge text="Overdue" color="var(--red-500)" bg="var(--red-50)" />}
                    {t.deadline && <span style={{ fontSize: '0.7rem', color: over ? 'var(--red-500)' : 'var(--text-tertiary)' }}>Due {formatDate(t.deadline)}</span>}
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent-400)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>+{t.xpReward}</span>
                  </div>
                  {t.notes && <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '4px', fontStyle: 'italic' }}>{t.notes}</p>}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                  <button onClick={() => setModal(t)} title="Edit"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: '3px 5px', fontSize: '0.8rem', borderRadius: 'var(--r-sm)' }}>
                    ✎
                  </button>
                  <button onClick={() => setConfirmId(t.id)} title="Delete"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: '3px 5px', fontSize: '0.8rem', borderRadius: 'var(--r-sm)' }}>
                    ✕
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'add' ? 'New Task' : 'Edit Task'}>
        {modal && <TaskForm initial={modal === 'add' ? blankForm : modal} onSave={handleSave} onCancel={() => setModal(null)} />}
      </Modal>

      <Modal isOpen={!!confirmId} onClose={() => setConfirmId(null)} title="Delete Task" width="360px">
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
          Remove this task permanently?
        </p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setConfirmId(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => { onDelete(confirmId); setConfirmId(null) }}>Delete</Button>
        </div>
      </Modal>
    </PageShell>
  )
}

export default Tasks
