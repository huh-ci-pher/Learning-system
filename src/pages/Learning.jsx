import React, { useState } from 'react'
import Card, { SectionHeader } from '../components/ui/Card.jsx'
import Badge from '../components/ui/Badge.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import PageShell from '../components/layout/PageShell.jsx'
import { LEVELS } from '../data/constants.js'
import { isUnlocked, levelPct } from '../utils/xpUtils.js'

const Learning = ({ state, onCompleteTopic, onUncompleteTopic }) => {
  const { xp, completedTopics } = state
  const [expanded, setExpanded] = useState(null)

  return (
    <PageShell title="Learning" subtitle="Track your Java backend roadmap">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {LEVELS.map((lv) => {
          const done       = (completedTopics[lv.id] || []).length
          const total      = lv.topics.length
          const pct        = levelPct(lv.id, completedTopics)
          const unlocked   = isUnlocked(lv.id, xp)
          const isExpanded = expanded === lv.id

          return (
            <div key={lv.id} style={{
              background: 'var(--surface-0)',
              border: `1px solid ${isExpanded ? lv.color + '60' : 'var(--border-subtle)'}`,
              borderRadius: 'var(--r-lg)',
              overflow: 'hidden',
              opacity: unlocked ? 1 : 0.5,
            }}>
              {/* Header */}
              <button
                type="button"
                onClick={() => unlocked && setExpanded(isExpanded ? null : lv.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  width: '100%', padding: '13px 16px',
                  background: 'transparent', border: 'none',
                  cursor: unlocked ? 'pointer' : 'default', textAlign: 'left',
                }}
              >
                <div style={{
                  width: '28px', height: '28px', borderRadius: 'var(--r-sm)',
                  background: `${lv.color}18`, border: `1px solid ${lv.color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.7rem', fontWeight: 800, fontFamily: 'var(--font-mono)',
                  color: lv.color, flexShrink: 0,
                }}>
                  {lv.id}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{lv.name}</span>
                    {!unlocked && <Badge text={`Requires ${lv.xpRequired.toLocaleString()} XP`} />}
                    <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: lv.color, fontWeight: 700, marginLeft: 'auto' }}>
                      {done}/{total}
                    </span>
                  </div>
                  <ProgressBar value={done} max={total} color={lv.color} height={4} />
                </div>

                {unlocked && (
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', flexShrink: 0 }}>
                    {isExpanded ? '▲' : '▼'}
                  </span>
                )}
              </button>

              {isExpanded && (
                <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border-subtle)' }}>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', padding: '10px 0 12px' }}>
                    {lv.description} · +{lv.xpPerTopic} XP per topic
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {lv.topics.map((topic) => {
                      const isDone = (completedTopics[lv.id] || []).includes(topic)
                      return (
                        <button
                          key={topic}
                          onClick={() => isDone
                            ? onUncompleteTopic(lv.id, topic)
                            : onCompleteTopic(lv.id, topic, lv.xpPerTopic)
                          }
                          title={isDone ? 'Click to mark incomplete' : `Click to mark complete (+${lv.xpPerTopic} XP)`}
                          style={{
                            padding: '6px 13px', borderRadius: 'var(--r-full)',
                            border: `1px solid ${isDone ? lv.color : 'var(--border-default)'}`,
                            background: isDone ? `${lv.color}18` : 'var(--surface-1)',
                            color: isDone ? lv.color : 'var(--text-secondary)',
                            fontSize: '0.8rem', fontWeight: isDone ? 600 : 400,
                            cursor: 'pointer',
                            transition: 'all var(--duration) var(--ease)',
                          }}
                        >
                          {isDone ? '✓ ' : ''}{topic}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </PageShell>
  )
}

export default Learning
