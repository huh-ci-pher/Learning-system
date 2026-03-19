import React, { useState, useCallback } from 'react'
import Card, { SectionHeader } from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Badge from '../components/ui/Badge.jsx'
import Modal from '../components/ui/Modal.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import PageShell from '../components/layout/PageShell.jsx'
import { PLAN_GOALS, PLAN_DURATION_UNITS, PLAN_LEVELS } from '../data/constants.js'
import { generatePlan, generateMockPlan } from '../utils/plannerUtils.js'
import { weekToTasks, getWeekProgress, isWeekStarted, isWeekCompleted, getPlanOverallProgress } from '../utils/executionUtils.js'
import { today } from '../utils/dateUtils.js'
import { genId } from '../utils/idUtils.js'

// ─────────────────────────────────────────────────────────────
// Shared label style
// ─────────────────────────────────────────────────────────────
const L = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  marginBottom: '5px',
}

// ─────────────────────────────────────────────────────────────
// Type colour helpers
// ─────────────────────────────────────────────────────────────
const TYPE_COLOR = {
  concept:        { color: 'var(--accent-500)', bg: 'var(--accent-50)',  label: 'Concept'  },
  practice:       { color: 'var(--blue-500)',   bg: 'var(--blue-50)',    label: 'Practice' },
  implementation: { color: 'var(--green-500)',  bg: 'var(--green-50)',   label: 'Build'    },
}

const PHASE_COLOR = {
  'Foundation':             { color: '#7c3aed', bg: '#f5f3ff' },
  'Core Concepts':          { color: 'var(--accent-500)', bg: 'var(--accent-50)' },
  'Practical Application':  { color: 'var(--blue-500)', bg: 'var(--blue-50)' },
  'Integration & Projects': { color: 'var(--green-500)', bg: 'var(--green-50)' },
  'Review & Capstone':      { color: 'var(--amber-500)', bg: 'var(--amber-50)' },
}

// ─────────────────────────────────────────────────────────────
// GeneratorForm — multi-goal, level-aware
// ─────────────────────────────────────────────────────────────
const defaultForm = {
  topic:        '',
  level:        'Beginner',
  dailyHours:   2,
  duration:     8,
  durationUnit: 'Weeks',
  goals:        ['Job Preparation'],
}

const GeneratorForm = ({ onGenerate, onCancel }) => {
  const [form, setForm]         = useState(defaultForm)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)
  const [loadingMsg, setLoadingMsg] = useState('')

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const toggleGoal = (g) => {
    setForm((f) => ({
      ...f,
      goals: f.goals.includes(g)
        ? f.goals.filter((x) => x !== g)
        : [...f.goals, g],
    }))
  }

  const handleGenerate = useCallback(async () => {
    // ── Input validation ───────────────────────────────────────
    const topic = form.topic.trim()
    if (!topic) { setError('Please enter a topic.'); return }
    if (form.goals.length === 0) { setError('Please select at least one goal.'); return }
    const duration = parseInt(form.duration) || 1
    const dailyHours = parseFloat(form.dailyHours) || 1
    if (duration < 1 || duration > 52) { setError('Duration must be between 1 and 52 weeks.'); return }

    console.log('[Planner] Generating plan...', { topic, level: form.level, goals: form.goals, duration, dailyHours })

    setLoading(true)
    setLoadingMsg('Preparing your plan…')
    setError(null)

    // AbortController for request timeout (8 seconds)
    const controller = new AbortController()
    const timeoutId = setTimeout(() => {
      controller.abort()
      console.warn('[Planner] API request timed out — falling back to local generator')
    }, 8000)

    let plan = null

    try {
      // ── Normalise week count (cap at 12 for fast generation) ──
      const totalWeekCount = Math.min(
        form.durationUnit === 'Days'   ? Math.ceil(duration / 7) :
        form.durationUnit === 'Months' ? duration * 4 :
        form.durationUnit === 'Years'  ? Math.min(duration * 52, 52) :
        duration,
        12
      )

      const goalStr = form.goals.join(' + ')
      const levelDesc =
        form.level === 'Beginner'     ? 'full structured roadmap with concept reading, guided practice, and step-by-step builds' :
        form.level === 'Intermediate' ? 'reduced theory, heavier practice load, more complex implementation tasks' :
        'minimal theory — architecture decisions, real-world projects, performance engineering, system design'

      const prompt = `Generate a study plan as pure JSON only. No markdown. No explanation. No prose outside the JSON.

Topic: ${topic}
Level: ${form.level} (${levelDesc})
Goals: ${goalStr}
Daily study hours: ${dailyHours}
Weeks: ${totalWeekCount}

Rules:
- Each week title must be unique and specific (e.g. "Java Stream API & Collectors" not "Core Concepts")
- Apply ALL goals: ${goalStr}
- Exactly 3 tasks per week: concept, practice, implementation

JSON shape — return ONLY this:
{"title":"plan title","overview":"2-3 sentences","milestones":["m1","m2","m3","m4"],"weeks":[{"week":1,"title":"unique title","phase":"Foundation","subtopics":["s1","s2","s3"],"dailyTasks":[{"id":"wt_1","type":"concept","text":"task","xpReward":40,"priority":"Medium","done":false},{"id":"wt_2","type":"practice","text":"task","xpReward":60,"priority":"High","done":false},{"id":"wt_3","type":"implementation","text":"task","xpReward":80,"priority":"High","done":false}],"project":"deliverable","checkpoint":"verification"}],"revisionStrategy":"text","projectSuggestions":["p1","p2","p3"],"practiceExercises":["e1","e2","e3"]}`

      setLoadingMsg('Generating with AI…')

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',   // Fast model — haiku is ~10× faster than sonnet for JSON
          max_tokens: 3000,
          messages: [{ role: 'user', content: prompt }],
        }),
      })

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}))
        throw new Error(errBody?.error?.message || `HTTP ${res.status}`)
      }

      const data = await res.json()
      if (data.error) throw new Error(data.error.message || 'API error')

      const raw   = (data.content || []).map((c) => c.text || '').join('').trim()
      if (!raw) throw new Error('Empty response from API')

      const clean = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim()
      const parsed = JSON.parse(clean)

      if (!parsed.weeks || !Array.isArray(parsed.weeks) || parsed.weeks.length === 0) {
        throw new Error('Invalid plan structure — no weeks array')
      }

      const weeks = parsed.weeks.map((w) => ({
        week:      w.week      || 1,
        title:     w.title     || `Week ${w.week || 1}`,
        phase:     w.phase     || 'Foundation',
        subtopics: Array.isArray(w.subtopics) ? w.subtopics : [],
        project:   w.project   || '',
        checkpoint:w.checkpoint|| '',
        hoursPlanned: +(dailyHours * 7).toFixed(1),
        started:   false,
        dailyTasks: (Array.isArray(w.dailyTasks) ? w.dailyTasks : []).map((t) => {
          if (typeof t === 'string') {
            return { id: genId('wt'), type: 'practice', text: t, xpReward: 60, priority: 'Medium', done: false }
          }
          return {
            id:       t.id       || genId('wt'),
            type:     t.type     || 'practice',
            text:     t.text     || String(t),
            xpReward: Number(t.xpReward) || 60,
            priority: t.priority || 'Medium',
            done:     false,
          }
        }),
      }))

      plan = {
        id:                    genId('plan'),
        topic,
        level:                 form.level,
        goals:                 form.goals,
        dailyHours,
        duration,
        durationUnit:          form.durationUnit,
        title:                 parsed.title    || `${topic} — ${form.goals.slice(0, 2).join(' + ')}`,
        overview:              parsed.overview || `A ${totalWeekCount}-week ${form.level.toLowerCase()} plan for ${topic}.`,
        milestones:            Array.isArray(parsed.milestones)          ? parsed.milestones          : [],
        weeks,
        totalWeeks:            weeks.length,
        revisionStrategy:      parsed.revisionStrategy      || '',
        projectSuggestions:    Array.isArray(parsed.projectSuggestions)  ? parsed.projectSuggestions  : [],
        practiceExercises:     Array.isArray(parsed.practiceExercises)   ? parsed.practiceExercises   : [],
        isAI:                  true,
        isDefault:             false,
        requireWeekCompletion: false,
        createdAt:             today(),
        updatedAt:             today(),
      }

      console.log('[Planner] Plan generated successfully via API', { weeks: plan.weeks.length, isAI: true })

    } catch (apiErr) {
      // ── API failed (timeout, network, parse error, etc.) ──────
      // Always fall back to local — never leave the user stuck
      const isAbort = apiErr.name === 'AbortError'
      console.warn(`[Planner] API ${isAbort ? 'timed out' : 'failed'}: ${apiErr.message} — using local generator`)

      setLoadingMsg('Using local generator…')
      try {
        plan = generatePlan({
          topic,
          level:        form.level,
          dailyHours,
          duration,
          durationUnit: form.durationUnit,
          goals:        form.goals,
        })
        console.log('[Planner] Plan generated successfully via local generator', { weeks: plan.weeks.length, isAI: false })
      } catch (localErr) {
        console.error('[Planner] Local generator also failed:', localErr)
        setError(`Could not generate plan: ${localErr.message}. Please check your inputs and try again.`)
        plan = null
      }
    } finally {
      // ── Always clean up — loading MUST stop ───────────────────
      clearTimeout(timeoutId)
      setLoading(false)
      setLoadingMsg('')
      console.log('[Planner] Generation complete. Plan ready:', !!plan)
    }

    if (plan) {
      onGenerate(plan)
    }
  }, [form, onGenerate])

  const multiGoal = form.goals.length > 1

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <label style={L}>Topic / Technology *</label>
        <input
          value={form.topic}
          onChange={(e) => set('topic', e.target.value)}
          placeholder="e.g. Spring Boot, DSA, React, System Design, DevOps…"
          autoFocus
          onKeyDown={(e) => { if (e.key === 'Enter' && form.topic.trim()) handleGenerate() }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        <div>
          <label style={L}>Level</label>
          <select value={form.level} onChange={(e) => set('level', e.target.value)}>
            {PLAN_LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label style={L}>Hours / Day</label>
          <input
            type="number" min="0.5" max="12" step="0.5"
            value={form.dailyHours}
            onChange={(e) => set('dailyHours', parseFloat(e.target.value) || 1)}
          />
        </div>
        <div>
          <label style={L}>Duration</label>
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              type="number" min="1" max="52"
              value={form.duration} style={{ width: '60px' }}
              onChange={(e) => set('duration', parseInt(e.target.value) || 1)}
            />
            <select value={form.durationUnit} onChange={(e) => set('durationUnit', e.target.value)}>
              {PLAN_DURATION_UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label style={L}>Goals — select all that apply *</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
          {PLAN_GOALS.map((g) => {
            const sel = form.goals.includes(g)
            return (
              <button
                key={g} type="button" onClick={() => toggleGoal(g)}
                style={{
                  padding: '5px 12px', borderRadius: 'var(--r-full)',
                  border: `1px solid ${sel ? 'var(--accent-400)' : 'var(--border-default)'}`,
                  background: sel ? 'var(--accent-50)' : 'var(--surface-1)',
                  color: sel ? 'var(--accent-600)' : 'var(--text-secondary)',
                  fontSize: '0.78rem', fontWeight: sel ? 600 : 400, cursor: 'pointer',
                  transition: 'all var(--duration)',
                }}
              >
                {sel ? '✓ ' : ''}{g}
              </button>
            )
          })}
        </div>
        {multiGoal && (
          <p style={{ fontSize: '0.72rem', color: 'var(--accent-500)', marginTop: '6px', fontWeight: 500 }}>
            Multi-goal mode: all {form.goals.length} goals will be applied simultaneously — tasks will reflect combined requirements
          </p>
        )}
      </div>

      {/* Level guidance */}
      <div style={{
        padding: '10px 12px', borderRadius: 'var(--r-md)',
        background: 'var(--surface-2)', fontSize: '0.78rem', color: 'var(--text-tertiary)',
      }}>
        <strong style={{ color: 'var(--text-secondary)' }}>{form.level}:</strong>{' '}
        {form.level === 'Beginner'
          ? 'Full structured roadmap — concept reading, guided practice, step-by-step builds.'
          : form.level === 'Intermediate'
          ? 'Lighter theory, heavier practice load, more complex implementation tasks.'
          : 'Minimal reading — architecture, performance, real-world projects, system design.'}
      </div>

      {error && (
        <div style={{
          padding: '10px 14px',
          background: 'var(--red-50)', border: '1px solid var(--red-100)',
          borderRadius: 'var(--r-md)', fontSize: '0.8rem', color: 'var(--red-600)',
          display: 'flex', alignItems: 'flex-start', gap: '8px',
        }}>
          <span style={{ flexShrink: 0, fontWeight: 700 }}>⚠</span>
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div style={{
          padding: '9px 14px', background: 'var(--accent-50)',
          border: '1px solid var(--accent-200)', borderRadius: 'var(--r-md)',
          fontSize: '0.8rem', color: 'var(--accent-600)',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>◌</span>
          {loadingMsg || 'Generating plan…'}
          <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', paddingTop: '4px' }}>
        <Button variant="ghost" onClick={onCancel} disabled={loading}>Cancel</Button>
        <Button
          variant="primary"
          disabled={!form.topic.trim() || form.goals.length === 0 || loading}
          onClick={handleGenerate}
        >
          {loading ? 'Generating…' : 'Generate Plan'}
        </Button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// WeekRow — expandable week with execution controls
// ─────────────────────────────────────────────────────────────
const WeekRow = ({
  week, weekIndex, plan, stateTasks,
  onStartWeek, onToggleTask, onAddTask, onRemoveTask,
  canStart, // false if previous week not done and requireWeekCompletion is on
  locked,
}) => {
  const [expanded, setExpanded] = useState(false)
  const [newTaskText, setNewTaskText] = useState('')

  const progress  = getWeekProgress(plan, weekIndex, stateTasks)
  const started   = isWeekStarted(plan, weekIndex, stateTasks)
  const completed = isWeekCompleted(plan, weekIndex, stateTasks)
  const phase     = week.phase || 'Foundation'
  const phaseStyle = PHASE_COLOR[phase] || PHASE_COLOR['Foundation']

  const handleStartWeek = () => {
    if (locked || (!canStart && !started)) return
    onStartWeek(weekIndex)
  }

  return (
    <div style={{
      border: `1px solid ${completed ? 'var(--green-100)' : expanded ? 'var(--border-default)' : 'var(--border-subtle)'}`,
      borderRadius: 'var(--r-lg)',
      overflow: 'hidden',
      opacity: locked ? 0.45 : 1,
      transition: 'border-color var(--duration)',
    }}>
      {/* ── Row header ── */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '11px 14px',
          background: completed ? 'var(--green-50)' : 'var(--surface-0)',
          cursor: locked ? 'not-allowed' : 'pointer',
          userSelect: 'none',
        }}
        onClick={() => !locked && setExpanded((e) => !e)}
      >
        {/* Week number */}
        <div style={{
          width: '26px', height: '26px', flexShrink: 0,
          borderRadius: 'var(--r-sm)',
          background: completed ? 'var(--green-500)' : started ? 'var(--accent-500)' : 'var(--surface-2)',
          color: (completed || started) ? '#fff' : 'var(--text-tertiary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.68rem', fontWeight: 800, fontFamily: 'var(--font-mono)',
        }}>
          {completed ? '✓' : week.week}
        </div>

        {/* Title + phase */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{
              fontSize: '0.8375rem', fontWeight: 600, color: 'var(--text-primary)',
              overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis',
              maxWidth: '300px',
            }}>
              {week.title}
            </span>
            <Badge
              text={phase}
              color={phaseStyle.color}
              bg={phaseStyle.bg}
              size="xs"
            />
            {locked && <Badge text="Locked" size="xs" />}
          </div>
          {/* Progress bar (shown when started) */}
          {started && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <ProgressBar value={progress.done} max={progress.total || 1} color={completed ? 'var(--green-500)' : 'var(--accent-500)'} height={3} />
              <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                {progress.done}/{progress.total}
              </span>
            </div>
          )}
        </div>

        {/* Actions + expand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {!started && !locked && (
            <Button
              variant="primary" size="xs"
              onClick={(e) => { e.stopPropagation(); handleStartWeek() }}
            >
              Start Week
            </Button>
          )}
          {started && !completed && (
            <Badge text={`${progress.pct}%`} color="var(--accent-500)" bg="var(--accent-50)" />
          )}
          {completed && <Badge text="Done" color="var(--green-600)" bg="var(--green-50)" />}
          <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginLeft: '2px' }}>
            {expanded ? '▲' : '▼'}
          </span>
        </div>
      </div>

      {/* ── Expanded body ── */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--surface-0)' }}>
          {/* Subtopics */}
          {week.subtopics?.length > 0 && (
            <div style={{ padding: '10px 14px 0', display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
              {week.subtopics.map((s, i) => (
                <span key={i} style={{
                  fontSize: '0.7rem', padding: '2px 8px',
                  borderRadius: 'var(--r-full)',
                  background: 'var(--surface-2)',
                  color: 'var(--text-tertiary)',
                }}>
                  {s}
                </span>
              ))}
            </div>
          )}

          {/* Tasks */}
          <div style={{ padding: '10px 14px' }}>
            <p style={{
              fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '0.06em', color: 'var(--text-tertiary)', marginBottom: '7px',
            }}>
              Tasks — {week.dailyTasks.length} items
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {week.dailyTasks.map((task) => {
                const tMeta = TYPE_COLOR[task.type] || TYPE_COLOR.practice
                // Check task manager for live completion state
                const liveTask = stateTasks.find((t) => t.planId === plan.id && t.planWeekIndex === weekIndex && t.title === task.text)
                const isDone   = liveTask ? liveTask.status === 'Done' : task.done

                return (
                  <div key={task.id} style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '7px 10px',
                    background: isDone ? 'var(--surface-1)' : 'var(--surface-0)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--r-md)',
                  }}>
                    {/* Checkbox */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onToggleTask(plan.id, weekIndex, task.id) }}
                      style={{
                        width: '16px', height: '16px', flexShrink: 0, borderRadius: '3px',
                        border: isDone ? 'none' : '1.5px solid var(--border-strong)',
                        background: isDone ? 'var(--green-500)' : 'transparent',
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      {isDone && <span style={{ color: '#fff', fontSize: '9px', lineHeight: 1 }}>✓</span>}
                    </button>

                    {/* Type badge */}
                    <span style={{
                      fontSize: '0.65rem', padding: '1px 6px', borderRadius: 'var(--r-full)',
                      background: tMeta.bg, color: tMeta.color, fontWeight: 600,
                      flexShrink: 0,
                    }}>
                      {tMeta.label}
                    </span>

                    {/* Task text */}
                    <span style={{
                      flex: 1, fontSize: '0.8rem',
                      color: isDone ? 'var(--text-tertiary)' : 'var(--text-secondary)',
                      textDecoration: isDone ? 'line-through' : 'none',
                      lineHeight: 1.45,
                    }}>
                      {task.text}
                    </span>

                    {/* XP chip */}
                    <span style={{
                      fontSize: '0.65rem', fontFamily: 'var(--font-mono)', fontWeight: 700,
                      color: 'var(--accent-400)', flexShrink: 0,
                    }}>
                      +{task.xpReward || 50}
                    </span>

                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onRemoveTask(plan.id, weekIndex, task.id) }}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--text-tertiary)', fontSize: '0.7rem',
                        padding: '2px 4px', flexShrink: 0, opacity: 0.5,
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )
              })}
            </div>

            {/* Add task inline */}
            <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
              <input
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="Add a task to this week…"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newTaskText.trim()) {
                    onAddTask(plan.id, weekIndex, newTaskText.trim())
                    setNewTaskText('')
                  }
                }}
                style={{ fontSize: '0.8rem', padding: '5px 10px' }}
              />
              <Button
                variant="ghost" size="sm"
                disabled={!newTaskText.trim()}
                onClick={() => {
                  if (newTaskText.trim()) {
                    onAddTask(plan.id, weekIndex, newTaskText.trim())
                    setNewTaskText('')
                  }
                }}
              >
                Add
              </Button>
            </div>
          </div>

          {/* Deliverable + checkpoint */}
          {(week.project || week.checkpoint) && (
            <div style={{
              margin: '0 14px 12px',
              padding: '8px 12px',
              background: 'var(--surface-2)',
              borderRadius: 'var(--r-md)',
              display: 'grid', gridTemplateColumns: week.project && week.checkpoint ? '1fr 1fr' : '1fr',
              gap: '8px',
            }}>
              {week.project && (
                <div>
                  <p style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '3px' }}>Deliverable</p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{week.project}</p>
                </div>
              )}
              {week.checkpoint && (
                <div>
                  <p style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '3px' }}>Checkpoint</p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>{week.checkpoint}</p>
                </div>
              )}
            </div>
          )}

          {/* Hours planned */}
          {week.hoursPlanned && (
            <div style={{ padding: '0 14px 10px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
                Planned: {week.hoursPlanned}h · ~{Math.round(week.hoursPlanned / 7 * 10) / 10}h/day
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// PlanDetail — full plan view with execution controls
// ─────────────────────────────────────────────────────────────
const PlanDetail = ({
  plan, stateTasks,
  onBack, onDelete, onRename,
  onStartWeek, onToggleTask, onAddTask, onRemoveTask,
  onToggleRequireCompletion,
}) => {
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleVal, setTitleVal]         = useState(plan.title)

  const overall = getPlanOverallProgress(plan, stateTasks)

  const handleRename = () => {
    if (titleVal.trim()) onRename(plan.id, titleVal.trim())
    setEditingTitle(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Plan header */}
      <div style={{
        background: 'var(--surface-invert)',
        borderRadius: 'var(--r-xl)',
        padding: '18px 22px',
        color: 'var(--text-on-accent)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <div style={{ flex: 1 }}>
            {editingTitle ? (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  value={titleVal}
                  onChange={(e) => setTitleVal(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleRename(); if (e.key === 'Escape') setEditingTitle(false) }}
                  style={{ fontSize: '0.9375rem', fontWeight: 700, flex: 1 }}
                  autoFocus
                />
                <Button size="sm" variant="primary" onClick={handleRename}>Save</Button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#f2f2f5' }}>{plan.title}</h2>
                <button
                  onClick={() => setEditingTitle(true)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontSize: '0.8rem' }}
                >✎</button>
              </div>
            )}
            <p style={{ fontSize: '0.78rem', color: '#6b6b6b', marginTop: '4px', lineHeight: 1.5 }}>
              {plan.overview}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', flexShrink: 0 }}>
            <Badge text={plan.level} style={{ background: '#1f1f26', color: '#a0a0ae' }} />
            <Badge text={`${plan.duration} ${plan.durationUnit}`} style={{ background: '#1f1f26', color: '#a0a0ae' }} />
            {plan.isAI && <Badge text="AI" style={{ background: '#1f1f26', color: '#7c7cf0' }} />}
            {plan.isDefault && <Badge text="Default" style={{ background: '#1f1f26', color: '#d97706' }} />}
          </div>
        </div>

        {/* Goal badges */}
        {plan.goals?.length > 0 && (
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '12px' }}>
            {plan.goals.map((g) => (
              <Badge key={g} text={g} style={{ background: '#27272a', color: '#a0a0ae' }} size="xs" />
            ))}
          </div>
        )}

        {/* Overall progress */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span style={{ fontSize: '0.7rem', color: '#606060' }}>Overall progress</span>
            <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: '#808080' }}>
              {overall.done}/{overall.total} tasks · {overall.pct}%
            </span>
          </div>
          <div style={{ background: '#2a2a2a', borderRadius: 'var(--r-full)', height: '4px', overflow: 'hidden' }}>
            <div style={{
              width: `${overall.pct}%`, height: '100%',
              background: overall.pct === 100 ? 'var(--green-500)' : 'var(--accent-500)',
              borderRadius: 'var(--r-full)',
              transition: 'width 0.45s var(--ease)',
            }} />
          </div>
        </div>
      </div>

      {/* Settings bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '8px 14px', background: 'var(--surface-1)',
        borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)',
        flexWrap: 'wrap', gap: '8px',
      }}>
        <div style={{ display: 'flex', align: 'center', gap: '8px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '7px', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={!!plan.requireWeekCompletion}
              onChange={() => onToggleRequireCompletion(plan.id, !plan.requireWeekCompletion)}
              style={{ width: '14px', height: '14px', cursor: 'pointer' }}
            />
            Require completion to unlock next week
          </label>
        </div>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>
          {plan.totalWeeks || plan.weeks.length} weeks · {plan.dailyHours}h/day
        </span>
      </div>

      {/* Milestones */}
      {plan.milestones?.length > 0 && (
        <Card>
          <SectionHeader title="Milestones" tight />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {plan.milestones.map((m, i) => {
              const mWeekNum = parseInt(m.match(/Week (\d+)/)?.[1])
              const mWeek    = mWeekNum ? plan.weeks.find((w) => w.week === mWeekNum) : null
              const mDone    = mWeek ? isWeekCompleted(plan, plan.weeks.indexOf(mWeek), stateTasks) : false
              return (
                <div key={i} style={{
                  display: 'flex', gap: '10px', alignItems: 'flex-start',
                  padding: '7px 10px',
                  background: mDone ? 'var(--green-50)' : 'var(--surface-1)',
                  borderRadius: 'var(--r-md)',
                  border: `1px solid ${mDone ? 'var(--green-100)' : 'var(--border-subtle)'}`,
                }}>
                  <span style={{
                    width: '20px', height: '20px', flexShrink: 0,
                    background: mDone ? 'var(--green-500)' : 'var(--accent-500)',
                    color: '#fff', borderRadius: 'var(--r-sm)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.65rem', fontWeight: 800, fontFamily: 'var(--font-mono)',
                  }}>
                    {mDone ? '✓' : i + 1}
                  </span>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{m}</span>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Weekly breakdown */}
      <Card>
        <SectionHeader
          title={`Weekly Breakdown — ${plan.weeks.length} weeks`}
          tight
          subtitle={`Click a week header to expand · Click "Start Week" to inject tasks into your task manager`}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {plan.weeks.map((week, idx) => {
            const prevCompleted = idx === 0
              ? true
              : isWeekCompleted(plan, idx - 1, stateTasks)
            const locked = !!plan.requireWeekCompletion && !prevCompleted && idx > 0

            return (
              <WeekRow
                key={idx}
                week={week}
                weekIndex={idx}
                plan={plan}
                stateTasks={stateTasks}
                onStartWeek={onStartWeek}
                onToggleTask={onToggleTask}
                onAddTask={onAddTask}
                onRemoveTask={onRemoveTask}
                canStart={prevCompleted}
                locked={locked}
              />
            )
          })}
        </div>
      </Card>

      {/* Resources */}
      {(plan.projectSuggestions?.length > 0 || plan.practiceExercises?.length > 0) && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          {plan.projectSuggestions?.length > 0 && (
            <Card>
              <SectionHeader title="Project Suggestions" tight />
              {plan.projectSuggestions.map((p, i) => (
                <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', padding: '4px 0', borderBottom: '1px solid var(--border-subtle)' }}>{p}</p>
              ))}
            </Card>
          )}
          {plan.practiceExercises?.length > 0 && (
            <Card>
              <SectionHeader title="Practice Exercises" tight />
              {plan.practiceExercises.map((e, i) => (
                <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', padding: '4px 0', borderBottom: '1px solid var(--border-subtle)' }}>{e}</p>
              ))}
            </Card>
          )}
        </div>
      )}

      {plan.revisionStrategy && (
        <Card style={{ borderLeft: '3px solid var(--accent-400)' }}>
          <SectionHeader title="Revision Strategy" tight />
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {plan.revisionStrategy}
          </p>
        </Card>
      )}

      {/* Bottom actions */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <Button variant="ghost" onClick={onBack}>← Back to plans</Button>
        <Button
          variant="danger"
          onClick={() => { if (window.confirm('Delete this plan? All linked tasks will also be removed.')) onDelete(plan.id) }}
        >
          Delete Plan
        </Button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// PlanCard — summary card in the plan list
// ─────────────────────────────────────────────────────────────
const PlanCard = ({ plan, stateTasks, isActive, onOpen, onSetActive }) => {
  const progress = getPlanOverallProgress(plan, stateTasks)
  const startedWeeks = plan.weeks?.filter((_, i) => isWeekStarted(plan, i, stateTasks)).length || 0

  return (
    <div
      onClick={onOpen}
      style={{
        background: 'var(--surface-0)',
        border: `1px solid ${isActive ? 'var(--accent-400)' : 'var(--border-subtle)'}`,
        borderRadius: 'var(--r-lg)',
        padding: '14px 16px',
        cursor: 'pointer',
        transition: 'border-color var(--duration)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{
            fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)',
            overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis',
          }}>
            {plan.title}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
            {plan.duration} {plan.durationUnit} · {plan.level} · {plan.weeks?.length || 0} weeks
          </p>
          {plan.goals?.length > 0 && (
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '5px' }}>
              {plan.goals.map((g) => (
                <Badge key={g} text={g} size="xs" style={{ fontSize: '0.62rem' }} />
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: '4px', flexShrink: 0, flexDirection: 'column', alignItems: 'flex-end' }}>
          {isActive && <Badge text="Active" color="var(--accent-500)" bg="var(--accent-50)" />}
          {plan.isDefault && <Badge text="Default" color="var(--amber-500)" bg="var(--amber-50)" />}
          {plan.isAI && <Badge text="AI" color="var(--green-600)" bg="var(--green-50)" />}
        </div>
      </div>

      <ProgressBar value={progress.done} max={progress.total || 1} color="var(--accent-500)" height={3} />

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>
          {progress.done}/{progress.total} tasks · {startedWeeks} weeks started
        </span>
        <span style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-400)', fontWeight: 700 }}>
          {progress.pct}%
        </span>
      </div>

      {!isActive && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onSetActive(plan.id) }}
          style={{
            marginTop: '8px', fontSize: '0.72rem', color: 'var(--text-tertiary)',
            background: 'none', border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--r-sm)', padding: '3px 9px', cursor: 'pointer',
          }}
        >
          Set as active
        </button>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Main Planner Page
// ─────────────────────────────────────────────────────────────
const Planner = ({
  state,
  onAddPlan,
  onUpdatePlan,
  onDeletePlan,
  onSetActivePlan,
  onStartPlanWeek,
  onTogglePlanWeekTask,
  onAddPlanWeekTask,
  onRemovePlanWeekTask,
  onToast,
}) => {
  const [showGenerator, setShowGenerator] = useState(false)
  const [selectedPlanId, setSelectedPlanId] = useState(null)

  const plans       = state.plans || []
  const stateTasks  = state.tasks || []
  const activePlanId = state.activePlanId
  const selectedPlan = selectedPlanId ? plans.find((p) => p.id === selectedPlanId) : null

  const handleGenerated = useCallback((plan) => {
    onAddPlan(plan)
    setShowGenerator(false)
    setSelectedPlanId(plan.id)
    onToast?.('Plan created', 'success')
  }, [onAddPlan, onToast])

  const handleStartWeek = useCallback((weekIndex) => {
    if (!selectedPlan) return
    const alreadyStarted = isWeekStarted(selectedPlan, weekIndex, stateTasks)
    if (alreadyStarted) {
      onToast?.('This week is already in your task manager', 'info')
      return
    }

    try {
      const { tasks } = weekToTasks(selectedPlan, weekIndex, { startNextWeek: false })
      onStartPlanWeek(selectedPlan.id, weekIndex, tasks)
      onToast?.(`Week ${weekIndex + 1} added to Tasks — ${tasks.length} tasks injected`, 'success')
    } catch (err) {
      onToast?.('Failed to start week', 'error')
    }
  }, [selectedPlan, stateTasks, onStartPlanWeek, onToast])

  const handleToggleRequireCompletion = useCallback((planId, value) => {
    onUpdatePlan(planId, { requireWeekCompletion: value })
  }, [onUpdatePlan])

  if (selectedPlan) {
    return (
      <PageShell title={selectedPlan.title} subtitle="Study plan">
        <PlanDetail
          plan={selectedPlan}
          stateTasks={stateTasks}
          onBack={() => setSelectedPlanId(null)}
          onDelete={(id) => { onDeletePlan(id); setSelectedPlanId(null) }}
          onRename={(id, title) => onUpdatePlan(id, { title })}
          onStartWeek={handleStartWeek}
          onToggleTask={onTogglePlanWeekTask}
          onAddTask={onAddPlanWeekTask}
          onRemoveTask={onRemovePlanWeekTask}
          onToggleRequireCompletion={handleToggleRequireCompletion}
        />
      </PageShell>
    )
  }

  return (
    <PageShell
      title="Planner"
      subtitle={`${plans.length} plan${plans.length !== 1 ? 's' : ''} · Click a plan to open it`}
      action={<Button variant="primary" onClick={() => setShowGenerator(true)}>+ New Plan</Button>}
    >
      {plans.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No plans yet"
          subtitle="Generate a study plan to get started. Plans are fully editable after creation."
          action={<Button variant="primary" onClick={() => setShowGenerator(true)}>Generate Plan</Button>}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '12px' }}>
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              stateTasks={stateTasks}
              isActive={plan.id === activePlanId}
              onOpen={() => setSelectedPlanId(plan.id)}
              onSetActive={onSetActivePlan}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={showGenerator}
        onClose={() => setShowGenerator(false)}
        title="Generate Study Plan"
        width="580px"
      >
        <GeneratorForm
          onGenerate={handleGenerated}
          onCancel={() => setShowGenerator(false)}
        />
      </Modal>
    </PageShell>
  )
}

export default Planner
