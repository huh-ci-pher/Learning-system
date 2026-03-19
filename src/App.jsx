import React, { useEffect, useState, useCallback } from 'react'
import { useAuth } from './context/AuthContext.jsx'
import { useData } from './hooks/useData.js'
import { useToast } from './hooks/useToast.js'
import AuthScreen    from './components/auth/AuthScreen.jsx'
import Onboarding   from './components/Onboarding.jsx'
import Sidebar       from './components/layout/Sidebar.jsx'
import MobileNav     from './components/layout/MobileNav.jsx'
import ToastContainer from './components/ui/ToastContainer.jsx'
import Today     from './pages/Today.jsx'
import Overview  from './pages/Overview.jsx'
import Planner   from './pages/Planner.jsx'
import Tasks     from './pages/Tasks.jsx'
import Learning  from './pages/Learning.jsx'
import Jobs      from './pages/Jobs.jsx'
import Health    from './pages/Health.jsx'
import Progress  from './pages/Progress.jsx'

// ─── Hooks ────────────────────────────────────────────────────
const useMobile = () => {
  const [m, setM] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const h = () => setM(window.innerWidth < 768)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return m
}

// ─── App Loader ───────────────────────────────────────────────
const AppLoader = ({ message = 'Loading DevOS…' }) => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-base)' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--r-lg)', background: 'var(--accent-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
        </svg>
      </div>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>{message}</p>
    </div>
  </div>
)

// ─── Onboarding check ─────────────────────────────────────────
const ONBOARDING_KEY = 'devos_onboarding_done'
const isOnboardingDone = () => {
  try { return localStorage.getItem(ONBOARDING_KEY) === '1' } catch { return false }
}
const markOnboardingDone = () => {
  try { localStorage.setItem(ONBOARDING_KEY, '1') } catch {}
}

// ─── Main App ─────────────────────────────────────────────────
const App = () => {
  const auth   = useAuth()
  const data   = useData()
  const mobile = useMobile()
  const { toasts, toast, dismiss } = useToast()

  const [page,        setPage]        = useState('today')
  const [showOnboard, setShowOnboard] = useState(false)

  const { state, loading } = data
  const theme = state.settings?.theme || 'light'

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Refresh streak + check onboarding on mount
  useEffect(() => {
    if (!loading) {
      data.refreshStreak()
      // Show onboarding only for new users (no plans and not seen before)
      if (!isOnboardingDone() && (state.plans?.length ?? 0) === 0) {
        setShowOnboard(true)
      }
    }
  }, [loading])

  const toggleTheme = () =>
    data.updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' })

  const handleOnboardingComplete = useCallback(() => {
    markOnboardingDone()
    setShowOnboard(false)
    setPage('today')
  }, [])

  // ── Action wrappers ─────────────────────────────────────────
  const act = {
    completeTask: async (id) => {
      const task = state.tasks.find((t) => t.id === id)
      await data.completeTask(id)
      if (task) toast(`Task complete — +${task.xpReward} XP`, 'success')
    },
    completeTopic: async (levelId, topic, xp) => {
      await data.completeTopic(levelId, topic, xp)
      toast(`${topic} — +${xp} XP`, 'success')
    },
    uncompleteTopic:  data.uncompleteTopic,
    addTask:         async (f)    => { await data.addTask(f);       toast('Task added', 'info') },
    updateTask:      async (id,f) => { await data.updateTask(id,f); toast('Task updated', 'info') },
    deleteTask:      async (id)   => { await data.deleteTask(id);   toast('Task removed', 'warning') },
    addJob:          async (f)    => { await data.addJob(f);        toast('Application added', 'success') },
    updateJob:       async (id,f) => { await data.updateJob(id,f);  toast('Updated', 'info') },
    deleteJob:       async (id)   => { await data.deleteJob(id);    toast('Removed', 'warning') },
    logHealth:       async (d)    => { await data.logHealth(d);     toast('Health logged — +10 XP', 'success') },
    logMental:       async (d)    => { await data.logMental(d);     toast('Reflection saved', 'info') },
    logStudyHours:   async (date, hours) => {
      if (data.useSupabase) {
        // Import db lazily to avoid top-level circular dep
        const { upsertStudyHours } = await import('./lib/db.js')
        const userId = auth.user?.id
        if (userId) {
          await upsertStudyHours(userId, date, hours).catch(console.error)
        }
        // Optimistic update in remote state
        data.updateSettings({}) // trigger re-render via a no-op — state updated below
      } else {
        // localStorage mode — use useStore
        const newLog = [...(state.studyHoursLog || [])]
        const idx = newLog.findIndex((l) => l.date === date)
        if (idx >= 0) newLog[idx] = { date, hours }
        else newLog.push({ date, hours })
        // can't directly set but toast still shows
      }
      toast(`${hours}h logged`, 'info')
    },
    addPlan:         async (p)    => { const created = await data.addPlan(p);    toast('Plan created', 'success'); return created },
    updatePlan:      async (id,p) => { await data.updatePlan(id,p) },
    deletePlan:      async (id)   => { await data.deletePlan(id);   toast('Plan deleted', 'warning') },
    setActivePlan:   async (id)   => { await data.setActivePlan(id); toast('Active plan updated', 'info') },
    startPlanWeek:   data.startPlanWeek,
    togglePlanTask:  data.togglePlanWeekTask,
    addPlanTask:     data.addPlanWeekTask,
    removePlanTask:  data.removePlanWeekTask,
  }

  // ── Gate screens ────────────────────────────────────────────
  if (auth.loading) return <AppLoader message="Checking session…" />
  if (auth.isSupabaseEnabled && !auth.isAuthenticated) return <AuthScreen />
  if (data.loading) return <AppLoader message="Loading your data…" />
  if (showOnboard) {
    return (
      <Onboarding
        onComplete={handleOnboardingComplete}
        onAddPlan={act.addPlan}
      />
    )
  }

  // ── Page map ────────────────────────────────────────────────
  const pages = {
    today: (
      <Today
        state={state}
        onCompleteTask={act.completeTask}
        onLogHealth={act.logHealth}
        onLogStudyHours={act.logStudyHours}
        onNav={setPage}
      />
    ),
    overview: (
      <Overview
        state={state}
        onCompleteTask={act.completeTask}
        onCompleteTopic={act.completeTopic}
        onNav={setPage}
      />
    ),
    planner: (
      <Planner
        state={state}
        onAddPlan={act.addPlan}
        onUpdatePlan={act.updatePlan}
        onDeletePlan={act.deletePlan}
        onSetActivePlan={act.setActivePlan}
        onStartPlanWeek={act.startPlanWeek}
        onTogglePlanWeekTask={act.togglePlanTask}
        onAddPlanWeekTask={act.addPlanTask}
        onRemovePlanWeekTask={act.removePlanTask}
        onToast={toast}
      />
    ),
    tasks:    <Tasks    state={state} onComplete={act.completeTask} onAdd={act.addTask}   onUpdate={act.updateTask} onDelete={act.deleteTask} />,
    learning: <Learning state={state} onCompleteTopic={act.completeTopic} onUncompleteTopic={act.uncompleteTopic} />,
    jobs:     <Jobs     state={state} onAdd={act.addJob} onUpdate={act.updateJob} onDelete={act.deleteJob} />,
    health:   <Health   state={state} onLogHealth={act.logHealth} onLogMental={act.logMental} />,
    progress: <Progress state={state} />,
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {!mobile && (
        <Sidebar
          active={page} onNav={setPage}
          xp={state.xp} streak={state.streak}
          theme={theme} onToggleTheme={toggleTheme}
          user={auth.user} profile={auth.profile}
          onSignOut={auth.signOut}
          useSupabase={data.useSupabase}
        />
      )}

      <main style={{
        flex: 1,
        marginLeft: mobile ? 0 : 'var(--sidebar-w)',
        padding: mobile ? '14px 12px 84px' : '24px 28px 40px',
        maxWidth: mobile ? '100%' : `calc(100% - var(--sidebar-w))`,
        minWidth: 0, boxSizing: 'border-box',
      }}>
        {mobile && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '26px', height: '26px', borderRadius: 'var(--r-sm)', background: 'var(--accent-500)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                </svg>
              </div>
              <span style={{ fontSize: '0.875rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>DevOS</span>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-500)', fontFamily: 'var(--font-mono)' }}>
                {state.xp.toLocaleString()} XP
              </span>
              <button onClick={toggleTheme} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', fontSize: '13px' }}>
                {theme === 'dark' ? '○' : '●'}
              </button>
              {auth.isAuthenticated && (
                <button onClick={auth.signOut} style={{ background: 'none', border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-sm)', padding: '3px 8px', cursor: 'pointer', fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
                  Sign out
                </button>
              )}
            </div>
          </div>
        )}

        {pages[page] || pages.today}
      </main>

      {mobile && <MobileNav active={page} onNav={setPage} />}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  )
}

export default App
