import React, { useState } from 'react'
import Button from './ui/Button.jsx'
import { PLAN_GOALS, LEVELS } from '../data/constants.js'
import { generatePlan } from '../utils/plannerUtils.js'

const STEPS = ['welcome', 'goal', 'topic', 'level', 'done']

const Step = ({ children, active }) =>
  active ? <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>{children}</div> : null

const OptionCard = ({ label, desc, selected, onClick }) => (
  <button
    onClick={onClick}
    style={{
      width: '100%', padding: '13px 16px', textAlign: 'left',
      border: `1.5px solid ${selected ? 'var(--accent-500)' : 'var(--border-subtle)'}`,
      borderRadius: 'var(--r-lg)',
      background: selected ? 'var(--accent-50)' : 'var(--surface-0)',
      cursor: 'pointer', transition: 'all var(--duration)',
      display: 'flex', alignItems: 'center', gap: '12px',
    }}
  >
    <div style={{
      width: '18px', height: '18px', borderRadius: '50%', flexShrink: 0,
      border: `2px solid ${selected ? 'var(--accent-500)' : 'var(--border-strong)'}`,
      background: selected ? 'var(--accent-500)' : 'transparent',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {selected && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fff' }} />}
    </div>
    <div>
      <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</p>
      {desc && <p style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>{desc}</p>}
    </div>
  </button>
)

const Onboarding = ({ onComplete, onAddPlan }) => {
  const [step,       setStep]    = useState(0)
  const [goals,      setGoals]   = useState([])
  const [topic,      setTopic]   = useState('')
  const [level,      setLevel]   = useState('Beginner')
  const [dailyHours, setHours]   = useState(2)
  const [generating, setGenerating] = useState(false)

  const stepId = STEPS[step]

  const toggleGoal = (g) =>
    setGoals((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g])

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1))
  const back = () => setStep((s) => Math.max(s - 1, 0))

  const handleFinish = async () => {
    setGenerating(true)
    try {
      const plan = generatePlan({
        topic:        topic || 'Java Backend Development',
        level,
        dailyHours,
        duration:     8,
        durationUnit: 'Weeks',
        goals:        goals.length > 0 ? goals : ['Skill Mastery'],
      })
      await onAddPlan(plan)
    } catch (err) {
      console.error('Onboarding plan generation failed:', err)
    } finally {
      setGenerating(false)
      onComplete()
    }
  }

  const LEVEL_DESCS = {
    Beginner:     'I am new to this topic — start from scratch',
    Intermediate: 'I know the basics — skip fundamentals',
    Advanced:     'I am experienced — focus on real-world projects',
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--surface-base)', padding: '24px',
    }}>
      <div style={{ width: '100%', maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '0' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: 'var(--r-lg)',
            background: 'var(--accent-500)', margin: '0 auto 12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Welcome to DevOS
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
            Set up your learning plan in 60 seconds
          </p>
        </div>

        {/* Progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: '24px' }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{
              width: i === step ? '20px' : '6px', height: '6px',
              borderRadius: '3px',
              background: i <= step ? 'var(--accent-500)' : 'var(--border-strong)',
              transition: 'all 0.25s var(--ease)',
            }} />
          ))}
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface-0)', border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--r-xl)', padding: '28px',
        }}>
          {/* ── Step 0: Welcome ── */}
          <Step active={stepId === 'welcome'}>
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '6px' }}>Let's get you set up</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                DevOS will create a personalised study plan, track your tasks, help you apply for jobs,
                and keep you consistent — all in one place.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {['Personalised study roadmap', 'Daily task management', 'Job application tracker', 'Progress & XP system'].map((f) => (
                <div key={f} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{ color: 'var(--green-500)', fontSize: '0.875rem', fontWeight: 700 }}>✓</span>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{f}</span>
                </div>
              ))}
            </div>
            <Button variant="primary" fullWidth size="lg" onClick={next}>Get started →</Button>
          </Step>

          {/* ── Step 1: Goals ── */}
          <Step active={stepId === 'goal'}>
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '4px' }}>What are you working towards?</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Select all that apply — your plan will cover all of them.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {PLAN_GOALS.map((g) => (
                <OptionCard
                  key={g} label={g}
                  selected={goals.includes(g)}
                  onClick={() => toggleGoal(g)}
                />
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button variant="ghost" onClick={back}>Back</Button>
              <Button variant="primary" fullWidth onClick={next} disabled={goals.length === 0}>
                Continue →
              </Button>
            </div>
          </Step>

          {/* ── Step 2: Topic ── */}
          <Step active={stepId === 'topic'}>
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '4px' }}>What do you want to learn?</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Enter your primary focus area right now.</p>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Topic / Technology
              </label>
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Java, Spring Boot, DSA, React, DevOps…"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && topic.trim() && next()}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Daily study time: {dailyHours}h
              </label>
              <input
                type="range" min="0.5" max="8" step="0.5"
                value={dailyHours}
                onChange={(e) => setHours(parseFloat(e.target.value))}
                style={{ width: '100%', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: '3px' }}>
                <span>30 min</span><span>4h</span><span>8h</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button variant="ghost" onClick={back}>Back</Button>
              <Button variant="primary" fullWidth onClick={next} disabled={!topic.trim()}>
                Continue →
              </Button>
            </div>
          </Step>

          {/* ── Step 3: Level ── */}
          <Step active={stepId === 'level'}>
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '4px' }}>What is your current level?</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>This shapes the difficulty of your plan.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {['Beginner', 'Intermediate', 'Advanced'].map((l) => (
                <OptionCard
                  key={l} label={l}
                  desc={LEVEL_DESCS[l]}
                  selected={level === l}
                  onClick={() => setLevel(l)}
                />
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button variant="ghost" onClick={back}>Back</Button>
              <Button variant="primary" fullWidth onClick={next}>
                Continue →
              </Button>
            </div>
          </Step>

          {/* ── Step 4: Done ── */}
          <Step active={stepId === 'done'}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🚀</div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '6px' }}>You're all set!</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                We'll generate your <strong>{topic || 'Java Backend'}</strong> plan for{' '}
                <strong>{level}</strong> level, focused on{' '}
                <strong>{goals.slice(0, 2).join(' + ')}</strong>.
              </p>
            </div>
            <div style={{
              padding: '12px 14px', background: 'var(--surface-1)',
              borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)',
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {[
                  { label: 'Topic',    value: topic || 'Java Backend' },
                  { label: 'Level',    value: level },
                  { label: 'Hours/day',value: `${dailyHours}h` },
                  { label: 'Duration', value: '8 weeks' },
                ].map((r) => (
                  <div key={r.label}>
                    <p style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{r.label}</p>
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>{r.value}</p>
                  </div>
                ))}
              </div>
            </div>
            <Button variant="primary" fullWidth size="lg" onClick={handleFinish} disabled={generating}>
              {generating ? 'Building your plan…' : 'Launch DevOS →'}
            </Button>
            <button
              onClick={onComplete}
              style={{ width: '100%', textAlign: 'center', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.78rem', color: 'var(--text-tertiary)', paddingTop: '4px' }}
            >
              Skip for now, I'll set up later
            </button>
          </Step>
        </div>
      </div>
    </div>
  )
}

export default Onboarding
