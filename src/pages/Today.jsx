import React, { useState } from 'react'
import Card, { SectionHeader } from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Badge from '../components/ui/Badge.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import RatingInput from '../components/ui/RatingInput.jsx'
import ToggleSwitch from '../components/ui/ToggleSwitch.jsx'
import PageShell from '../components/layout/PageShell.jsx'
import { CATEGORY_META, PRIORITY_META } from '../data/constants.js'
import { today, formatDate, isOverdue } from '../utils/dateUtils.js'
import { getCurrentLevel, getLevelProgress } from '../utils/xpUtils.js'
import { weeklyHours } from '../utils/statsUtils.js'
import { isWeekStarted, getWeekProgress } from '../utils/executionUtils.js'

// ─── Greeting ─────────────────────────────────────────────────
const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const getDayLabel = () =>
  new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

// ─── Study Hours Logger ───────────────────────────────────────
const StudyLogger = ({ studyHoursLog, onLogHours }) => {
  const todayEntry = studyHoursLog?.find((l) => l.date === today())
  const [hours, setHours] = useState(todayEntry?.hours ?? 0)
  const [saved, setSaved] = useState(false)

  const handle = (val) => {
    setHours(val)
    setSaved(false)
  }

  const save = () => {
    onLogHours(today(), hours)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
        Study hours today:
      </span>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        {[0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6].map((h) => (
          <button
            key={h}
            onClick={() => handle(h)}
            style={{
              padding: '4px 10px', borderRadius: 'var(--r-full)',
              border: `1px solid ${hours === h ? 'var(--accent-500)' : 'var(--border-subtle)'}`,
              background: hours === h ? 'var(--accent-50)' : 'var(--surface-1)',
              color: hours === h ? 'var(--accent-600)' : 'var(--text-tertiary)',
              fontSize: '0.78rem', fontWeight: hours === h ? 700 : 400, cursor: 'pointer',
            }}
          >
            {h}h
          </button>
        ))}
      </div>
      <Button variant={saved ? 'success' : 'primary'} size="sm" onClick={save} disabled={hours === 0}>
        {saved ? '✓ Saved' : 'Log'}
      </Button>
    </div>
  )
}

// ─── Quick Health Check-in ────────────────────────────────────
const QuickHealthCheckin = ({ onLogHealth, healthLogs }) => {
  const todayLog = healthLogs?.find((l) => l.date === today())
  const [energy, setEnergy] = useState(todayLog?.energyLevel ?? 7)
  const [mood,   setMood]   = useState(todayLog?.moodLevel ?? 7)
  const [water,  setWater]  = useState(todayLog?.waterLitres ?? 2)
  const [saved,  setSaved]  = useState(!!todayLog)

  const save = () => {
    onLogHealth({
      ...(todayLog || {}),
      date:         today(),
      energyLevel:  energy,
      moodLevel:    mood,
      waterLitres:  water,
      walkMinutes:  todayLog?.walkMinutes ?? 0,
      exercised:    todayLog?.exercised ?? false,
      sunlight:     todayLog?.sunlight ?? false,
      sleepTime:    todayLog?.sleepTime ?? '23:00',
      wakeTime:     todayLog?.wakeTime ?? '07:00',
      sleepQuality: todayLog?.sleepQuality ?? 7,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Energy — {energy}/10
          </p>
          <RatingInput value={energy} onChange={setEnergy} color="var(--amber-500)" max={10} />
        </div>
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Mood — {mood}/10
          </p>
          <RatingInput value={mood} onChange={setMood} color="var(--green-500)" max={10} />
        </div>
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Water (L)
          </p>
          <input
            type="number" min="0" max="10" step="0.25"
            value={water}
            onChange={(e) => setWater(parseFloat(e.target.value) || 0)}
            style={{ width: '80px', padding: '5px 8px', fontSize: '0.8rem' }}
          />
        </div>
      </div>
      <div>
        <Button variant={saved ? 'success' : 'secondary'} size="sm" onClick={save}>
          {saved ? '✓ Check-in saved (+10 XP)' : 'Save daily check-in (+10 XP)'}
        </Button>
      </div>
    </div>
  )
}

// ─── Task Item ────────────────────────────────────────────────
const TodayTaskItem = ({ task, onComplete }) => {
  const cat  = CATEGORY_META[task.category] || {}
  const isDone = task.status === 'Done'
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: '10px',
      padding: '10px 12px', borderRadius: 'var(--r-md)',
      background: isDone ? 'var(--surface-1)' : 'var(--surface-0)',
      border: `1px solid ${isDone ? 'var(--border-subtle)' : 'var(--border-default)'}`,
      opacity: isDone ? 0.6 : 1, transition: 'all var(--duration)',
    }}>
      <button
        onClick={() => !isDone && onComplete(task.id)}
        disabled={isDone}
        style={{
          width: '18px', height: '18px', flexShrink: 0, marginTop: '1px',
          borderRadius: '4px', cursor: isDone ? 'default' : 'pointer',
          border: isDone ? 'none' : '1.5px solid var(--border-strong)',
          background: isDone ? 'var(--green-500)' : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        {isDone && <span style={{ color: '#fff', fontSize: '10px', fontWeight: 800 }}>✓</span>}
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: '0.8375rem', fontWeight: 500, color: 'var(--text-primary)',
          textDecoration: isDone ? 'line-through' : 'none',
          overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis',
        }}>
          {task.title}
        </p>
        <div style={{ display: 'flex', gap: '5px', marginTop: '3px', alignItems: 'center' }}>
          <Badge text={task.category} color={cat.color} bg={cat.bg} dot size="xs" />
          {task.planWeekTitle && (
            <span style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>
              {task.planWeekTitle}
            </span>
          )}
        </div>
      </div>
      <span style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-400)', flexShrink: 0 }}>
        +{task.xpReward}
      </span>
    </div>
  )
}

// ─── Main Today Page ──────────────────────────────────────────
const Today = ({ state, onCompleteTask, onLogHealth, onLogStudyHours, onNav }) => {
  const { tasks, plans, activePlanId, xp, streak, studyHoursLog, healthLogs } = state

  const todayStr    = today()
  const level       = getCurrentLevel(xp)
  const wHours      = weeklyHours(studyHoursLog || [])
  const todayStudy  = (studyHoursLog || []).find((l) => l.date === todayStr)?.hours ?? 0

  // Tasks due today or overdue and not done
  const todayTasks = tasks
    .filter((t) => t.status !== 'Done' && t.deadline && t.deadline <= todayStr)
    .sort((a, b) => {
      const pri = { High: 0, Medium: 1, Low: 2 }
      return (pri[a.priority] ?? 1) - (pri[b.priority] ?? 1)
    })

  // All pending tasks (no deadline or future)
  const upcomingTasks = tasks
    .filter((t) => t.status !== 'Done' && (!t.deadline || t.deadline > todayStr))
    .slice(0, 5)

  // Active plan current week
  const activePlan = plans?.find((p) => p.id === activePlanId) ?? plans?.[0]
  const currentWeek = activePlan?.weeks?.find((w) => isWeekStarted(activePlan, activePlan.weeks.indexOf(w), tasks))
    ?? activePlan?.weeks?.[0]
  const weekIdx = currentWeek ? activePlan.weeks.indexOf(currentWeek) : -1
  const weekProgress = currentWeek ? getWeekProgress(activePlan, weekIdx, tasks) : null

  const doneToday = tasks.filter((t) => t.status === 'Done' && t.deadline === todayStr).length

  const displayName = state.settings?.displayName || 'Developer'

  return (
    <PageShell
      title={`${getGreeting()}`}
      subtitle={getDayLabel()}
    >
      {/* ── Daily summary strip ── */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {[
          { label: 'XP today',     value: `${xp.toLocaleString()}`, color: 'var(--accent-500)' },
          { label: 'Streak',       value: `${streak}d`,              color: 'var(--amber-500)' },
          { label: 'Tasks done',   value: doneToday,                 color: 'var(--green-500)' },
          { label: 'Study today',  value: `${todayStudy}h`,          color: 'var(--blue-500)' },
          { label: 'Week study',   value: `${wHours.toFixed(1)}h`,   color: 'var(--accent-400)' },
        ].map((s) => (
          <div key={s.label} style={{
            flex: 1, minWidth: '100px',
            background: 'var(--surface-0)', border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--r-lg)', padding: '12px 14px',
          }}>
            <p style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
              {s.label}
            </p>
            <p style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: s.color, lineHeight: 1 }}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* ── Study hours logger ── */}
      <Card>
        <SectionHeader title="Log Study Hours" subtitle="How much have you studied today?" tight />
        <StudyLogger studyHoursLog={studyHoursLog} onLogHours={onLogStudyHours} />
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '14px' }}>
        {/* ── Tasks due today ── */}
        <Card>
          <SectionHeader
            title={todayTasks.length > 0 ? `Due Today — ${todayTasks.length} tasks` : 'No tasks due today'}
            subtitle={todayTasks.length > 0 ? 'Complete these first' : 'You are all caught up'}
            action={<Button variant="ghost" size="xs" onClick={() => onNav('tasks')}>View all</Button>}
          />
          {todayTasks.length === 0 ? (
            <div style={{ padding: '12px 0', textAlign: 'center' }}>
              <p style={{ fontSize: '1.5rem', marginBottom: '6px' }}>✓</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>No tasks due — great work!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {todayTasks.slice(0, 6).map((t) => (
                <TodayTaskItem key={t.id} task={t} onComplete={onCompleteTask} />
              ))}
              {todayTasks.length > 6 && (
                <Button variant="ghost" size="sm" onClick={() => onNav('tasks')} fullWidth>
                  +{todayTasks.length - 6} more tasks
                </Button>
              )}
            </div>
          )}
        </Card>

        {/* ── Current plan week ── */}
        <Card>
          <SectionHeader
            title={currentWeek ? `Current Week: ${currentWeek.title}` : 'No active plan week'}
            subtitle={activePlan ? activePlan.title : 'Start a plan to see weekly tasks'}
            action={<Button variant="ghost" size="xs" onClick={() => onNav('planner')}>Open planner</Button>}
          />
          {!currentWeek ? (
            <div style={{ padding: '12px 0', textAlign: 'center' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '10px' }}>
                Go to Planner → open a plan → click "Start Week"
              </p>
              <Button variant="primary" size="sm" onClick={() => onNav('planner')}>
                Go to Planner
              </Button>
            </div>
          ) : (
            <>
              {weekProgress && (
                <div style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>Week progress</span>
                    <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-500)', fontWeight: 700 }}>
                      {weekProgress.done}/{weekProgress.total}
                    </span>
                  </div>
                  <ProgressBar value={weekProgress.done} max={weekProgress.total || 1} color="var(--accent-500)" height={5} />
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {currentWeek.dailyTasks?.slice(0, 5).map((task) => {
                  const liveTask = tasks.find(
                    (t) => t.planId === activePlan.id && t.planWeekIndex === weekIdx && t.title === task.text
                  )
                  const isDone = liveTask ? liveTask.status === 'Done' : task.done
                  const TYPE_COLOR = {
                    concept:        { color: 'var(--accent-500)', bg: 'var(--accent-50)',  label: 'Concept'  },
                    practice:       { color: 'var(--blue-500)',   bg: 'var(--blue-50)',    label: 'Practice' },
                    implementation: { color: 'var(--green-500)',  bg: 'var(--green-50)',   label: 'Build'    },
                  }
                  const meta = TYPE_COLOR[task.type] || TYPE_COLOR.practice
                  return (
                    <div key={task.id} style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      padding: '7px 9px', borderRadius: 'var(--r-sm)',
                      background: isDone ? 'var(--surface-1)' : 'var(--surface-0)',
                      border: '1px solid var(--border-subtle)',
                      opacity: isDone ? 0.5 : 1,
                    }}>
                      <div style={{
                        width: '14px', height: '14px', borderRadius: '3px', flexShrink: 0,
                        border: isDone ? 'none' : '1.5px solid var(--border-strong)',
                        background: isDone ? 'var(--green-500)' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {isDone && <span style={{ color: '#fff', fontSize: '8px', fontWeight: 800 }}>✓</span>}
                      </div>
                      <span style={{
                        fontSize: '0.65rem', padding: '1px 6px', borderRadius: 'var(--r-full)',
                        background: meta.bg, color: meta.color, fontWeight: 600, flexShrink: 0,
                      }}>
                        {meta.label}
                      </span>
                      <span style={{
                        flex: 1, fontSize: '0.78rem', color: 'var(--text-secondary)',
                        textDecoration: isDone ? 'line-through' : 'none',
                        overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis',
                      }}>
                        {task.text}
                      </span>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* ── Upcoming tasks ── */}
      {upcomingTasks.length > 0 && (
        <Card>
          <SectionHeader
            title="Up Next"
            subtitle="Pending tasks without a deadline today"
            action={<Button variant="ghost" size="xs" onClick={() => onNav('tasks')}>View all</Button>}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {upcomingTasks.map((t) => (
              <TodayTaskItem key={t.id} task={t} onComplete={onCompleteTask} />
            ))}
          </div>
        </Card>
      )}

      {/* ── Daily health check-in ── */}
      <Card>
        <SectionHeader
          title="Daily Check-in"
          subtitle="2-minute wellness snapshot"
          action={<Button variant="ghost" size="xs" onClick={() => onNav('health')}>Full log</Button>}
        />
        <QuickHealthCheckin onLogHealth={onLogHealth} healthLogs={healthLogs} />
      </Card>
    </PageShell>
  )
}

export default Today
