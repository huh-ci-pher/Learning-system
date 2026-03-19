import React, { useState } from 'react'
import Card, { SectionHeader } from '../components/ui/Card.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import RatingInput from '../components/ui/RatingInput.jsx'
import ToggleSwitch from '../components/ui/ToggleSwitch.jsx'
import Button from '../components/ui/Button.jsx'
import PageShell from '../components/layout/PageShell.jsx'
import Divider from '../components/ui/Divider.jsx'
import { avgMetric } from '../utils/statsUtils.js'
import { today, sleepDuration, formatDateShort } from '../utils/dateUtils.js'

const defaultHealth = (log) => log || {
  date: today(), sleepTime: '23:00', wakeTime: '07:00', sleepQuality: 7,
  walkMinutes: 30, exercised: false, waterLitres: 2, sunlight: false,
  energyLevel: 7, moodLevel: 7,
}
const defaultMental = (log) => log || {
  date: today(), reflection: '', stressLevel: 5, overthinkingNote: '',
  goalClarity: 7, gratitude: '',
}

const L = { display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }

const Health = ({ state, onLogHealth, onLogMental }) => {
  const todayH = state.healthLogs.find((l) => l.date === today())
  const todayM = state.mentalLogs.find((l)  => l.date === today())

  const [h, setH]   = useState(defaultHealth(todayH))
  const [m, setM]   = useState(defaultMental(todayM))
  const [saved, setSaved] = useState({ h: false, m: false })

  const sh = (k, v) => setH((p) => ({ ...p, [k]: v }))
  const sm = (k, v) => setM((p) => ({ ...p, [k]: v }))

  const saveHealth = () => {
    onLogHealth({ ...h, date: today() })
    setSaved((s) => ({ ...s, h: true }))
    setTimeout(() => setSaved((s) => ({ ...s, h: false })), 2200)
  }

  const saveMental = () => {
    onLogMental({ ...m, date: today() })
    setSaved((s) => ({ ...s, m: true }))
    setTimeout(() => setSaved((s) => ({ ...s, m: false })), 2200)
  }

  const avgSleep  = avgMetric(state.healthLogs, 'sleepQuality')
  const avgEnergy = avgMetric(state.healthLogs, 'energyLevel')
  const avgMood   = avgMetric(state.healthLogs, 'moodLevel')
  const avgWalk   = avgMetric(state.healthLogs, 'walkMinutes')
  const duration  = sleepDuration(h.sleepTime, h.wakeTime)

  return (
    <PageShell title="Health & Wellbeing" subtitle="Daily tracking for sustainable performance">
      {/* Averages */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <StatCard label="Avg Sleep" value={`${avgSleep}/10`} color="var(--blue-500)" sub="quality" />
        <StatCard label="Avg Energy" value={`${avgEnergy}/10`} color="var(--amber-500)" sub="per day" />
        <StatCard label="Avg Mood" value={`${avgMood}/10`} color="var(--green-500)" sub="per day" />
        <StatCard label="Avg Walk" value={`${Math.round(avgWalk)}m`} color="var(--accent-500)" sub="minutes/day" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
        {/* Sleep */}
        <Card>
          <SectionHeader title="Sleep" subtitle={`Tonight: ${duration}`} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><label style={L}>Sleep time</label>
                <input type="time" value={h.sleepTime} onChange={(e) => sh('sleepTime', e.target.value)} />
              </div>
              <div><label style={L}>Wake time</label>
                <input type="time" value={h.wakeTime} onChange={(e) => sh('wakeTime', e.target.value)} />
              </div>
            </div>
            <div>
              <label style={L}>Sleep quality — {h.sleepQuality}/10</label>
              <RatingInput value={h.sleepQuality} onChange={(v) => sh('sleepQuality', v)} color="var(--blue-500)" />
            </div>
          </div>
        </Card>

        {/* Physical */}
        <Card>
          <SectionHeader title="Physical Activity" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div><label style={L}>Walk (minutes)</label>
              <input type="number" min="0" max="300" step="5" value={h.walkMinutes} onChange={(e) => sh('walkMinutes', parseInt(e.target.value) || 0)} />
            </div>
            <ToggleSwitch checked={h.exercised} onChange={(v) => sh('exercised', v)} label="Exercise session completed" color="var(--green-500)" />
            <ToggleSwitch checked={h.sunlight} onChange={(v) => sh('sunlight', v)} label="Sunlight exposure" color="var(--amber-500)" />
          </div>
        </Card>

        {/* Wellness */}
        <Card>
          <SectionHeader title="Wellness" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div><label style={L}>Water intake (litres)</label>
              <input type="number" min="0" max="10" step="0.25" value={h.waterLitres} onChange={(e) => sh('waterLitres', parseFloat(e.target.value) || 0)} />
            </div>
            <div>
              <label style={L}>Energy level — {h.energyLevel}/10</label>
              <RatingInput value={h.energyLevel} onChange={(v) => sh('energyLevel', v)} color="var(--amber-500)" />
            </div>
            <div>
              <label style={L}>Mood — {h.moodLevel}/10</label>
              <RatingInput value={h.moodLevel} onChange={(v) => sh('moodLevel', v)} color="var(--green-500)" />
            </div>
          </div>
        </Card>

        {/* Mental */}
        <Card>
          <SectionHeader title="Mental Check-in" subtitle="2 minutes of reflection" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
            <div>
              <label style={L}>Stress level — {m.stressLevel}/10</label>
              <RatingInput value={m.stressLevel} onChange={(v) => sm('stressLevel', v)} color="var(--red-500)" />
            </div>
            <div>
              <label style={L}>Goal clarity — {m.goalClarity}/10</label>
              <RatingInput value={m.goalClarity} onChange={(v) => sm('goalClarity', v)} color="var(--accent-500)" />
            </div>
            <div><label style={L}>Daily reflection</label>
              <textarea value={m.reflection} onChange={(e) => sm('reflection', e.target.value)} placeholder="How was your focus today?" rows={2} />
            </div>
            <div><label style={L}>Overthinking note</label>
              <input value={m.overthinkingNote} onChange={(e) => sm('overthinkingNote', e.target.value)} placeholder="Write it down to release it" />
            </div>
            <div><label style={L}>Gratitude</label>
              <input value={m.gratitude} onChange={(e) => sm('gratitude', e.target.value)} placeholder="One thing you are grateful for" />
            </div>
          </div>
        </Card>
      </div>

      {/* Save row */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <Button variant="primary" size="lg" onClick={saveHealth} style={{ flex: 1 }}>
          {saved.h ? '✓ Health Saved' : 'Save Health Log (+10 XP)'}
        </Button>
        <Button variant="secondary" size="lg" onClick={saveMental} style={{ flex: 1 }}>
          {saved.m ? '✓ Reflection Saved' : 'Save Reflection'}
        </Button>
      </div>

      {/* History table */}
      {state.healthLogs.length > 0 && (
        <Card style={{ overflowX: 'auto' }}>
          <SectionHeader title="Recent Health Logs" subtitle="Last 7 entries" />
          <table>
            <thead>
              <tr>
                {['Date','Sleep','Duration','Quality','Walk','Water','Energy','Mood'].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state.healthLogs.slice(0, 7).map((log) => (
                <tr key={log.id}>
                  <td style={{ fontWeight: 600 }}>{formatDateShort(log.date)}</td>
                  <td style={{ color: 'var(--text-tertiary)' }}>{log.sleepTime}</td>
                  <td style={{ color: 'var(--text-tertiary)' }}>{sleepDuration(log.sleepTime, log.wakeTime)}</td>
                  <td><span style={{ fontWeight: 700, color: log.sleepQuality >= 7 ? 'var(--green-500)' : log.sleepQuality >= 5 ? 'var(--amber-500)' : 'var(--red-500)' }}>{log.sleepQuality}</span></td>
                  <td style={{ color: 'var(--text-tertiary)' }}>{log.walkMinutes}m</td>
                  <td style={{ color: 'var(--text-tertiary)' }}>{log.waterLitres}L</td>
                  <td><span style={{ fontWeight: 700, color: log.energyLevel >= 7 ? 'var(--green-500)' : 'var(--amber-500)' }}>{log.energyLevel}</span></td>
                  <td><span style={{ fontWeight: 700, color: log.moodLevel >= 7 ? 'var(--green-500)' : 'var(--amber-500)' }}>{log.moodLevel}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </PageShell>
  )
}

export default Health
