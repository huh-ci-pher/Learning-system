import React from 'react'
import Card, { SectionHeader } from '../components/ui/Card.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import Badge from '../components/ui/Badge.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import Button from '../components/ui/Button.jsx'
import PageShell from '../components/layout/PageShell.jsx'
import { LEVELS, CATEGORY_META, PRIORITY_META, STATUS_META } from '../data/constants.js'
import { getCurrentLevel, getNextLevel, getLevelProgress, getXpToNext, isUnlocked, totalTopicCount, doneTopicCount } from '../utils/xpUtils.js'
import { productivityScore, weeklyHours } from '../utils/statsUtils.js'
import { formatDate, isOverdue } from '../utils/dateUtils.js'

const XPSummary = ({ xp }) => {
  const level   = getCurrentLevel(xp)
  const next    = getNextLevel(xp)
  const pct     = getLevelProgress(xp)
  const toNext  = getXpToNext(xp)

  return (
    <div style={{
      background: 'var(--surface-invert)',
      borderRadius: 'var(--r-xl)',
      padding: '18px 22px',
      color: 'var(--text-on-accent)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
        <div>
          <p style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#808080', marginBottom: '4px' }}>
            Current Level
          </p>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: level.color, lineHeight: 1.2 }}>
            {level.id}. {level.name}
          </h2>
          <p style={{ fontSize: '0.75rem', color: '#6b6b6b', marginTop: '3px' }}>{level.description}</p>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#f2f2f5', lineHeight: 1 }}>
            {xp.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.7rem', color: '#606060', marginTop: '2px' }}>total XP</div>
        </div>
      </div>

      <div style={{ background: '#2a2a2a', borderRadius: 'var(--r-full)', height: '5px', overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%',
          background: `linear-gradient(90deg, ${level.color}, ${next?.color || level.color})`,
          borderRadius: 'var(--r-full)',
          transition: 'width 0.5s var(--ease)',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
        <span style={{ fontSize: '0.68rem', color: '#565656' }}>
          {pct}% to {next ? `Level ${next.id}` : 'Max'}
        </span>
        {next && (
          <span style={{ fontSize: '0.68rem', color: '#565656' }}>
            {toNext.toLocaleString()} XP remaining
          </span>
        )}
      </div>
    </div>
  )
}

const Overview = ({ state, onCompleteTask, onCompleteTopic, onNav }) => {
  const { xp, tasks, streak, studyHoursLog, completedTopics, jobs, plans } = state

  const pendingTasks  = tasks.filter((t) => t.status !== 'Done').slice(0, 5)
  const score         = productivityScore(tasks, streak, studyHoursLog)
  const wHours        = weeklyHours(studyHoursLog)
  const doneTopics    = doneTopicCount(completedTopics)
  const totalTopics   = totalTopicCount()
  const activeJobs    = jobs.filter((j) => j.status !== 'Rejected').length
  const currentLevel  = getCurrentLevel(xp)

  return (
    <PageShell
      title="Overview"
      subtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
    >
      <XPSummary xp={xp} />

      {/* Metrics */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <StatCard label="Streak"        value={`${streak}d`}           color="var(--amber-500)"  sub="consecutive days"  />
        <StatCard label="Weekly Study"  value={`${wHours.toFixed(1)}h`} color="var(--accent-500)" sub="hours this week"    />
        <StatCard label="Topics Done"   value={`${doneTopics}/${totalTopics}`} color="var(--green-500)"  sub="mastered"         />
        <StatCard label="Active Jobs"   value={activeJobs}              color="var(--blue-500)"   sub="in pipeline"       />
        <StatCard label="Productivity"  value={`${score}%`}             color="var(--accent-400)" sub="composite score"   />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
        {/* Tasks */}
        <Card>
          <SectionHeader
            title="Pending Tasks"
            subtitle={`${pendingTasks.length} items`}
            action={<Button variant="ghost" size="xs" onClick={() => onNav('tasks')}>View all</Button>}
          />
          {pendingTasks.length === 0 ? (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', padding: '8px 0' }}>No pending tasks.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {pendingTasks.map((t) => {
                const cat  = CATEGORY_META[t.category] || {}
                const pri  = PRIORITY_META[t.priority] || {}
                const over = isOverdue(t.deadline)
                return (
                  <div key={t.id} style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '9px 11px',
                    background: 'var(--surface-1)',
                    border: `1px solid ${over ? 'var(--red-100)' : 'var(--border-subtle)'}`,
                    borderRadius: 'var(--r-md)',
                  }}>
                    <button
                      onClick={() => onCompleteTask(t.id)}
                      style={{
                        width: '16px', height: '16px', flexShrink: 0,
                        borderRadius: '50%',
                        border: '1.5px solid var(--border-strong)',
                        background: 'transparent', cursor: 'pointer',
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                        {t.title}
                      </p>
                      <div style={{ display: 'flex', gap: '4px', marginTop: '3px', flexWrap: 'wrap' }}>
                        <Badge text={t.category} color={cat.color} bg={cat.bg} dot />
                        {over && <Badge text="Overdue" color="var(--red-500)" bg="var(--red-50)" />}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.68rem', color: 'var(--accent-400)', fontWeight: 600, fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                      +{t.xpReward}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        {/* Roadmap */}
        <Card>
          <SectionHeader
            title="Learning Roadmap"
            action={<Button variant="ghost" size="xs" onClick={() => onNav('learning')}>Details</Button>}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {LEVELS.map((lv) => {
              const done  = (completedTopics[lv.id] || []).length
              const total = lv.topics.length
              const pct   = Math.round((done / total) * 100)
              const unlocked = isUnlocked(lv.id, xp)
              return (
                <div key={lv.id} style={{ opacity: unlocked ? 1 : 0.4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: unlocked ? 600 : 400, color: unlocked ? lv.color : 'var(--text-tertiary)' }}>
                      {lv.id}. {lv.name}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                      {done}/{total}
                    </span>
                  </div>
                  <ProgressBar value={done} max={total} color={unlocked ? lv.color : 'var(--border-strong)'} height={4} />
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* Active level topics */}
      <Card>
        <SectionHeader
          title={`Level ${currentLevel.id}: ${currentLevel.name} — Topics`}
          subtitle="Select a topic to mark it complete"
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
                  background: done ? currentLevel.color : 'var(--surface-1)',
                  color: done ? '#fff' : 'var(--text-secondary)',
                  fontSize: '0.78rem', fontWeight: done ? 600 : 400,
                  cursor: done ? 'default' : 'pointer',
                  transition: 'all var(--duration) var(--ease)',
                }}
              >
                {done ? '✓ ' : ''}{topic}
              </button>
            )
          })}
        </div>
        <p style={{ marginTop: '10px', fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>
          +{currentLevel.xpPerTopic} XP per topic · {currentLevel.topics.length - (completedTopics[currentLevel.id] || []).length} remaining
        </p>
      </Card>

      {/* Active plan snippet */}
      {plans && plans.length > 0 && (() => {
        const plan = plans.find((p) => p.id === state.activePlanId) || plans[0]
        const week = plan?.weeks?.[0]
        if (!plan || !week) return null
        return (
          <Card>
            <SectionHeader
              title={`Active Plan: ${plan.title}`}
              subtitle={`Week 1 · ${week.theme}`}
              action={<Button variant="ghost" size="xs" onClick={() => onNav('planner')}>Open planner</Button>}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {week.dailyTasks.slice(0, 4).map((task) => (
                <div key={task.id} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '7px 10px', background: 'var(--surface-1)',
                  borderRadius: 'var(--r-md)',
                  border: '1px solid var(--border-subtle)',
                  opacity: task.done ? 0.5 : 1,
                }}>
                  <span style={{
                    width: '14px', height: '14px', borderRadius: '50%', flexShrink: 0,
                    border: task.done ? 'none' : '1.5px solid var(--border-strong)',
                    background: task.done ? 'var(--green-500)' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {task.done && <span style={{ color: '#fff', fontSize: '8px', fontWeight: 800 }}>✓</span>}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textDecoration: task.done ? 'line-through' : 'none' }}>
                    {task.text}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )
      })()}
    </PageShell>
  )
}

export default Overview
