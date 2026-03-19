import React from 'react'
import Card, { SectionHeader } from '../components/ui/Card.jsx'
import Badge from '../components/ui/Badge.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import Button from '../components/ui/Button.jsx'
import PageShell from '../components/layout/PageShell.jsx'
import { LEVELS, CATEGORY_META } from '../data/constants.js'
import { getCurrentLevel, getNextLevel, getLevelProgress, getXpToNext, isUnlocked, totalTopicCount, doneTopicCount } from '../utils/xpUtils.js'
import { productivityScore, weeklyHours, monthlyHours, hoursForDays } from '../utils/statsUtils.js'
import { formatDate, isOverdue, today, shortWeekDay } from '../utils/dateUtils.js'
import { JOB_STATUS_META } from '../data/constants.js'

// ─── XP Progress Banner ───────────────────────────────────────
const XPBanner = ({ xp }) => {
  const level  = getCurrentLevel(xp)
  const next   = getNextLevel(xp)
  const pct    = getLevelProgress(xp)
  const toNext = getXpToNext(xp)

  return (
    <div style={{
      background: 'var(--surface-invert)', borderRadius: 'var(--r-xl)',
      padding: '18px 22px', color: 'var(--text-on-accent)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
        <div>
          <p style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6b6b6b', marginBottom: '4px' }}>
            Current Level
          </p>
          <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: level.color }}>
            {level.id}. {level.name}
          </h2>
          <p style={{ fontSize: '0.72rem', color: '#5a5a5a', marginTop: '2px' }}>{level.description}</p>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: '1.875rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: '#f2f2f5', lineHeight: 1 }}>
            {xp.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.68rem', color: '#565656', marginTop: '2px' }}>Total XP</div>
        </div>
      </div>
      <div style={{ background: '#232323', borderRadius: 'var(--r-full)', height: '5px', overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%',
          background: `linear-gradient(90deg, ${level.color}, ${next?.color || level.color})`,
          borderRadius: 'var(--r-full)', transition: 'width 0.5s var(--ease)',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
        <span style={{ fontSize: '0.65rem', color: '#565656' }}>{pct}% to {next ? `Level ${next.id}` : 'Max'}</span>
        {next && <span style={{ fontSize: '0.65rem', color: '#565656' }}>{toNext.toLocaleString()} XP remaining</span>}
      </div>
    </div>
  )
}

// ─── Study Hours Bar Chart ────────────────────────────────────
const StudyChart = ({ studyHoursLog }) => {
  const data = hoursForDays(studyHoursLog || [], 14)
  const max  = Math.max(...data.map((d) => d.hours), 1)

  return (
    <div>
      <div style={{ display: 'flex', gap: '3px', alignItems: 'flex-end', height: '72px' }}>
        {data.map((d, i) => {
          const pct     = (d.hours / max) * 100
          const isToday = d.date === today()
          const color   = pct > 60 ? 'var(--green-500)' : pct > 20 ? 'var(--accent-400)' : 'var(--surface-3)'
          return (
            <div key={i} title={`${shortWeekDay(d.date)}: ${d.hours}h`}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', height: '100%' }}>
              <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end' }}>
                <div style={{
                  width: '100%', borderRadius: '3px 3px 0 0',
                  height: d.hours > 0 ? `${Math.max(pct, 6)}%` : '2px',
                  background: isToday ? 'var(--accent-500)' : color,
                  transition: 'height 0.4s var(--ease)',
                  outline: isToday ? '2px solid var(--accent-300)' : 'none',
                }} />
              </div>
              <span style={{ fontSize: '0.55rem', color: isToday ? 'var(--accent-500)' : 'var(--text-tertiary)', fontWeight: isToday ? 700 : 400 }}>
                {shortWeekDay(d.date).slice(0, 1)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Job Pipeline Mini Board ──────────────────────────────────
const JobPipeline = ({ jobs }) => {
  const stages = ['Applied', 'Screening', 'Interview', 'Offer']
  const counts = {}
  stages.forEach((s) => { counts[s] = jobs.filter((j) => j.status === s).length })
  const rejected = jobs.filter((j) => j.status === 'Rejected').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {stages.map((stage) => {
        const meta  = JOB_STATUS_META[stage] || {}
        const count = counts[stage] || 0
        const pct   = jobs.length > 0 ? Math.round((count / jobs.length) * 100) : 0
        return (
          <div key={stage} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)', width: '68px', flexShrink: 0 }}>
              {stage}
            </span>
            <div style={{ flex: 1, background: 'var(--surface-2)', borderRadius: 'var(--r-full)', height: '6px', overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: meta.color || 'var(--accent-400)', borderRadius: 'var(--r-full)', transition: 'width 0.4s var(--ease)', minWidth: count > 0 ? '6px' : '0' }} />
            </div>
            <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: meta.color || 'var(--text-tertiary)', width: '16px', textAlign: 'right', flexShrink: 0 }}>
              {count}
            </span>
          </div>
        )
      })}
      {rejected > 0 && (
        <p style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
          {rejected} rejected — keep applying
        </p>
      )}
    </div>
  )
}

// ─── Skill Progress Rings ─────────────────────────────────────
const SkillRings = ({ xp, completedTopics }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {LEVELS.map((lv) => {
        const done     = (completedTopics[lv.id] || []).length
        const total    = lv.topics.length
        const pct      = Math.round((done / total) * 100)
        const unlocked = isUnlocked(lv.id, xp)
        return (
          <div key={lv.id} style={{ opacity: unlocked ? 1 : 0.4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: unlocked ? 600 : 400, color: unlocked ? lv.color : 'var(--text-tertiary)' }}>
                {lv.id}. {lv.name}
              </span>
              <span style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: lv.color, fontWeight: 700 }}>
                {done}/{total}
              </span>
            </div>
            <ProgressBar value={done} max={total} color={unlocked ? lv.color : 'var(--border-strong)'} height={4} />
          </div>
        )
      })}
    </div>
  )
}

// ─── Weekly Stats Row ─────────────────────────────────────────
const WeeklyStats = ({ tasks, streak, studyHoursLog, jobs }) => {
  const wHours   = weeklyHours(studyHoursLog || [])
  const mHours   = monthlyHours(studyHoursLog || [])
  const score    = productivityScore(tasks, streak, studyHoursLog || [])
  const doneCount = tasks.filter((t) => t.status === 'Done').length
  const total    = tasks.length
  const openJobs = jobs.filter((j) => j.status !== 'Rejected').length

  const stats = [
    { label: 'Streak',       value: `${streak}d`,          sub: 'consecutive',   color: 'var(--amber-500)' },
    { label: 'This week',    value: `${wHours.toFixed(1)}h`, sub: 'study hours',  color: 'var(--accent-500)' },
    { label: 'This month',   value: `${mHours.toFixed(0)}h`, sub: 'study hours', color: 'var(--blue-500)'   },
    { label: 'Tasks done',   value: `${doneCount}/${total}`, sub: 'completed',   color: 'var(--green-500)'  },
    { label: 'Productivity', value: `${score}%`,             sub: 'composite',   color: 'var(--accent-400)' },
    { label: 'Open apps',    value: openJobs,                sub: 'in pipeline', color: 'var(--blue-500)'   },
  ]

  return (
    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
      {stats.map((s) => (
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
          <p style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', marginTop: '3px' }}>{s.sub}</p>
        </div>
      ))}
    </div>
  )
}

// ─── Main Overview ────────────────────────────────────────────
const Overview = ({ state, onCompleteTask, onCompleteTopic, onNav }) => {
  const { xp, tasks, streak, studyHoursLog, completedTopics, jobs, plans, activePlanId } = state

  const todayStr     = today()
  const pendingTasks = tasks.filter((t) => t.status !== 'Done' && t.deadline && t.deadline <= todayStr).slice(0, 4)
  const currentLevel = getCurrentLevel(xp)
  const totalTopics  = totalTopicCount()
  const doneTopics   = doneTopicCount(completedTopics)

  // Active plan
  const activePlan = plans?.find((p) => p.id === activePlanId) ?? plans?.[0]

  return (
    <PageShell
      title="Overview"
      subtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      action={<Button variant="primary" size="sm" onClick={() => onNav('today')}>Today's Focus →</Button>}
    >
      <XPBanner xp={xp} />

      <WeeklyStats tasks={tasks} streak={streak} studyHoursLog={studyHoursLog} jobs={jobs} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
        {/* Study hours chart */}
        <Card>
          <SectionHeader
            title="Study Hours — Last 14 Days"
            subtitle={`${weeklyHours(studyHoursLog || []).toFixed(1)}h this week`}
          />
          <StudyChart studyHoursLog={studyHoursLog} />
        </Card>

        {/* Tasks due today */}
        <Card>
          <SectionHeader
            title="Due Today"
            subtitle={`${pendingTasks.length} tasks need attention`}
            action={<Button variant="ghost" size="xs" onClick={() => onNav('tasks')}>All tasks</Button>}
          />
          {pendingTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <p style={{ fontSize: '1.25rem', marginBottom: '4px' }}>✓</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Nothing due today</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {pendingTasks.map((t) => {
                const cat  = CATEGORY_META[t.category] || {}
                const over = isOverdue(t.deadline)
                return (
                  <div key={t.id} style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '8px 10px', borderRadius: 'var(--r-md)',
                    background: 'var(--surface-1)',
                    border: `1px solid ${over ? 'var(--red-100)' : 'var(--border-subtle)'}`,
                  }}>
                    <button onClick={() => onCompleteTask(t.id)} style={{
                      width: '16px', height: '16px', flexShrink: 0, borderRadius: '4px',
                      border: '1.5px solid var(--border-strong)', background: 'transparent', cursor: 'pointer',
                    }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '0.8rem', fontWeight: 500, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                        {t.title}
                      </p>
                      <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                        <Badge text={t.category} color={cat.color} bg={cat.bg} dot size="xs" />
                        {over && <Badge text="Overdue" color="var(--red-500)" bg="var(--red-50)" size="xs" />}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-400)', fontWeight: 700, flexShrink: 0 }}>
                      +{t.xpReward}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
        {/* Skill map */}
        <Card>
          <SectionHeader
            title="Learning Roadmap"
            subtitle={`${doneTopics}/${totalTopics} topics mastered`}
            action={<Button variant="ghost" size="xs" onClick={() => onNav('learning')}>Details</Button>}
          />
          <SkillRings xp={xp} completedTopics={completedTopics} />
        </Card>

        {/* Job pipeline */}
        <Card>
          <SectionHeader
            title="Job Pipeline"
            subtitle={`${jobs.length} applications tracked`}
            action={<Button variant="ghost" size="xs" onClick={() => onNav('jobs')}>Manage</Button>}
          />
          {jobs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '8px' }}>No applications yet</p>
              <Button variant="primary" size="sm" onClick={() => onNav('jobs')}>Add application</Button>
            </div>
          ) : (
            <JobPipeline jobs={jobs} />
          )}
        </Card>
      </div>

      {/* Active plan snippet */}
      {activePlan && (
        <Card>
          <SectionHeader
            title={`Active Plan: ${activePlan.title}`}
            subtitle={`${activePlan.weeks?.length || 0} weeks · ${activePlan.level}`}
            action={<Button variant="ghost" size="xs" onClick={() => onNav('planner')}>Open planner</Button>}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {activePlan.goals?.map((g) => (
              <Badge key={g} text={g} size="sm" />
            ))}
          </div>
          {activePlan.weeks?.length > 0 && (
            <div style={{ marginTop: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>Plan completion</span>
                <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-500)', fontWeight: 700 }}>
                  {activePlan.weeks.filter((w) => w.started).length}/{activePlan.weeks.length} weeks started
                </span>
              </div>
              <ProgressBar
                value={activePlan.weeks.filter((w) => w.started).length}
                max={activePlan.weeks.length}
                color="var(--accent-500)" height={5}
              />
            </div>
          )}
        </Card>
      )}

      {/* Current level topics */}
      <Card>
        <SectionHeader
          title={`Level ${currentLevel.id}: ${currentLevel.name} — Topics`}
          subtitle="Click to mark complete and earn XP"
          action={<Button variant="ghost" size="xs" onClick={() => onNav('learning')}>All levels</Button>}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {currentLevel.topics.map((topic) => {
            const done = (completedTopics[currentLevel.id] || []).includes(topic)
            return (
              <button
                key={topic}
                onClick={() => !done && onCompleteTopic(currentLevel.id, topic, currentLevel.xpPerTopic)}
                style={{
                  padding: '5px 12px', borderRadius: 'var(--r-full)',
                  border: `1px solid ${done ? currentLevel.color : 'var(--border-default)'}`,
                  background: done ? `${currentLevel.color}18` : 'var(--surface-1)',
                  color: done ? currentLevel.color : 'var(--text-secondary)',
                  fontSize: '0.78rem', fontWeight: done ? 600 : 400,
                  cursor: done ? 'default' : 'pointer',
                  transition: 'all var(--duration)',
                }}
              >
                {done ? '✓ ' : ''}{topic}
              </button>
            )
          })}
        </div>
        <p style={{ marginTop: '8px', fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>
          +{currentLevel.xpPerTopic} XP per topic
        </p>
      </Card>
    </PageShell>
  )
}

export default Overview
