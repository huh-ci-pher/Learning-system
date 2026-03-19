import React from 'react'
import Card, { SectionHeader } from '../components/ui/Card.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import Badge from '../components/ui/Badge.jsx'
import PageShell from '../components/layout/PageShell.jsx'
import { LEVELS } from '../data/constants.js'
import { isUnlocked, totalTopicCount, doneTopicCount } from '../utils/xpUtils.js'
import { productivityScore, weeklyHours, monthlyHours, avgMetric, hoursForDays } from '../utils/statsUtils.js'
import { shortWeekDay } from '../utils/dateUtils.js'

const BarChart = ({ data, color = 'var(--accent-400)', maxH = 80 }) => {
  const max = Math.max(...data.map((d) => d.hours), 0.1)
  return (
    <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: `${maxH}px` }}>
      {data.map((d, i) => {
        const pct = (d.hours / max) * 100
        const barColor = pct >= 70 ? 'var(--green-500)' : pct >= 40 ? color : 'var(--surface-3)'
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', height: '100%' }}>
            <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end' }}>
              <div title={`${d.hours}h`} style={{
                width: '100%',
                height: d.hours > 0 ? `${Math.max(pct, 6)}%` : '2px',
                background: barColor,
                borderRadius: '3px 3px 0 0',
                transition: 'height 0.4s var(--ease)',
              }} />
            </div>
            <span style={{ fontSize: '0.58rem', color: 'var(--text-tertiary)' }}>
              {shortWeekDay(d.date).slice(0, 2)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

const Progress = ({ state }) => {
  const { xp, completedTopics, streak, tasks, studyHoursLog, healthLogs, jobs } = state

  const wHours     = weeklyHours(studyHoursLog)
  const mHours     = monthlyHours(studyHoursLog)
  const score      = productivityScore(tasks, streak, studyHoursLog)
  const doneCount  = tasks.filter((t) => t.status === 'Done').length
  const taskRate   = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0
  const totalT     = totalTopicCount()
  const doneT      = doneTopicCount(completedTopics)
  const last7      = hoursForDays(studyHoursLog, 7)
  const last30     = hoursForDays(studyHoursLog, 30)
  const avgSleep   = avgMetric(healthLogs, 'sleepQuality')
  const avgEnergy  = avgMetric(healthLogs, 'energyLevel')
  const avgMood    = avgMetric(healthLogs, 'moodLevel')
  const interviewCount = jobs.filter((j) => j.status === 'Interview' || j.status === 'Offer').length

  return (
    <PageShell title="Progress" subtitle="Analytics across all dimensions">
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <StatCard label="Productivity"  value={`${score}%`}            color="var(--accent-500)"  sub="composite" />
        <StatCard label="Streak"        value={`${streak}d`}           color="var(--amber-500)"   sub="days" />
        <StatCard label="Monthly Study" value={`${mHours.toFixed(0)}h`} color="var(--blue-500)"   sub="this month" />
        <StatCard label="Task Rate"     value={`${taskRate}%`}         color="var(--green-500)"   sub={`${doneCount}/${tasks.length}`} />
        <StatCard label="Skills"        value={`${doneT}/${totalT}`}   color="var(--accent-400)"  sub="topics" />
        <StatCard label="Interviews"    value={interviewCount}         color="var(--blue-500)"    sub="+ offers" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
        <Card>
          <SectionHeader title="Study Hours — Last 7 Days" subtitle={`${wHours.toFixed(1)}h this week`} />
          <BarChart data={last7} maxH={90} />
        </Card>
        <Card>
          <SectionHeader title="Wellness Averages" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Sleep quality', value: avgSleep,  color: 'var(--blue-500)' },
              { label: 'Energy level',  value: avgEnergy, color: 'var(--amber-500)' },
              { label: 'Mood',          value: avgMood,   color: 'var(--green-500)' },
            ].map((row) => (
              <div key={row.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{row.label}</span>
                  <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: row.color }}>{row.value}/10</span>
                </div>
                <ProgressBar value={row.value} max={10} color={row.color} height={5} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <SectionHeader title="Study Hours — Last 30 Days" subtitle={`${mHours.toFixed(0)}h total`} />
        <BarChart data={last30} maxH={80} />
      </Card>

      <Card>
        <SectionHeader title="Skill Map" subtitle={`${doneT} of ${totalT} topics completed`} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {LEVELS.map((lv) => {
            const done     = (completedTopics[lv.id] || []).length
            const total    = lv.topics.length
            const unlocked = isUnlocked(lv.id, xp)
            return (
              <div key={lv.id} style={{ opacity: unlocked ? 1 : 0.45 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: unlocked ? lv.color : 'var(--text-tertiary)' }}>
                      {lv.id}. {lv.name}
                    </span>
                    {!unlocked && <Badge text="Locked" />}
                  </div>
                  <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: lv.color, fontWeight: 700 }}>
                    {done}/{total}
                  </span>
                </div>
                <ProgressBar value={done} max={total} color={unlocked ? lv.color : 'var(--border-strong)'} height={6} />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                  {lv.topics.map((topic) => {
                    const isDone = (completedTopics[lv.id] || []).includes(topic)
                    return (
                      <span key={topic} style={{
                        fontSize: '0.68rem', padding: '2px 8px', borderRadius: 'var(--r-full)',
                        background: isDone ? `${lv.color}18` : 'var(--surface-2)',
                        color: isDone ? lv.color : 'var(--text-tertiary)',
                        border: `1px solid ${isDone ? lv.color + '40' : 'transparent'}`,
                        fontWeight: isDone ? 600 : 400,
                      }}>
                        {isDone ? '✓ ' : ''}{topic}
                      </span>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </PageShell>
  )
}

export default Progress
