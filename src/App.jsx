import React, { useEffect, useState } from 'react'
import Sidebar      from './components/layout/Sidebar.jsx'
import MobileNav    from './components/layout/MobileNav.jsx'
import ToastContainer from './components/ui/ToastContainer.jsx'
import Overview     from './pages/Overview.jsx'
import Planner      from './pages/Planner.jsx'
import Tasks        from './pages/Tasks.jsx'
import Learning     from './pages/Learning.jsx'
import Jobs         from './pages/Jobs.jsx'
import Health       from './pages/Health.jsx'
import Progress     from './pages/Progress.jsx'
import { useStore } from './hooks/useStore.js'
import { useToast } from './hooks/useToast.js'

const useMobile = () => {
  const [mobile, setMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const h = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return mobile
}

const App = () => {
  const [page, setPage] = useState('overview')
  const mobile = useMobile()
  const { toasts, toast, dismiss } = useToast()
  const store = useStore()
  const { state } = store

  const theme = state.settings?.theme || 'light'

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => { store.refreshStreak() }, [])

  const toggleTheme = () =>
    store.updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' })

  // ── Centralised action wrappers ─────────────────────────────
  const act = {
    // Learning
    completeTask: (id) => {
      const task = state.tasks.find((t) => t.id === id)
      store.completeTask(id)
      if (task) toast(`Task complete — +${task.xpReward} XP`, 'success')
    },
    completeTopic: (levelId, topic, xp) => {
      store.completeTopic(levelId, topic, xp)
      toast(`${topic} — +${xp} XP`, 'success')
    },
    uncompleteTopic: store.uncompleteTopic,

    // Tasks
    addTask:    (f)    => { store.addTask(f);         toast('Task added', 'info') },
    updateTask: (id,f) => { store.updateTask(id,f);   toast('Task updated', 'info') },
    deleteTask: (id)   => { store.deleteTask(id);     toast('Task removed', 'warning') },

    // Jobs
    addJob:    (f)    => { store.addJob(f);           toast('Application added', 'success') },
    updateJob: (id,f) => { store.updateJob(id,f);     toast('Updated', 'info') },
    deleteJob: (id)   => { store.deleteJob(id);       toast('Removed', 'warning') },

    // Health
    logHealth: (d) => { store.logHealth(d);           toast('Health logged — +10 XP', 'success') },
    logMental: (d) => { store.logMental(d);           toast('Reflection saved', 'info') },

    // Plans
    addPlan:       (p)     => { store.addPlan(p) },
    updatePlan:    (id, p) => { store.updatePlan(id, p) },
    deletePlan:    (id)    => { store.deletePlan(id);   toast('Plan deleted', 'warning') },
    setActivePlan: (id)    => { store.setActivePlan(id); toast('Active plan set', 'info') },

    // ── Execution pipeline ───────────────────────────────────
    startPlanWeek: (planId, weekIndex, tasks) => {
      store.startPlanWeek(planId, weekIndex, tasks)
    },

    // Plan week task editing
    togglePlanTask:  (p, w, t)  => { store.togglePlanWeekTask(p, w, t) },
    addPlanTask:     (p, w, tx) => { store.addPlanWeekTask(p, w, tx) },
    removePlanTask:  (p, w, t)  => { store.removePlanWeekTask(p, w, t) },
  }

  const pages = {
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
    tasks: (
      <Tasks
        state={state}
        onComplete={act.completeTask}
        onAdd={act.addTask}
        onUpdate={act.updateTask}
        onDelete={act.deleteTask}
      />
    ),
    learning: (
      <Learning
        state={state}
        onCompleteTopic={act.completeTopic}
        onUncompleteTopic={act.uncompleteTopic}
      />
    ),
    jobs: (
      <Jobs
        state={state}
        onAdd={act.addJob}
        onUpdate={act.updateJob}
        onDelete={act.deleteJob}
      />
    ),
    health: (
      <Health
        state={state}
        onLogHealth={act.logHealth}
        onLogMental={act.logMental}
      />
    ),
    progress: <Progress state={state} />,
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {!mobile && (
        <Sidebar
          active={page}
          onNav={setPage}
          xp={state.xp}
          streak={state.streak}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      <main style={{
        flex: 1,
        marginLeft: mobile ? 0 : 'var(--sidebar-w)',
        padding: mobile ? '16px 14px 84px' : '24px 28px 40px',
        maxWidth: mobile ? '100%' : `calc(100% - var(--sidebar-w))`,
        minWidth: 0,
        boxSizing: 'border-box',
      }}>
        {mobile && (
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginBottom: '16px', paddingBottom: '12px',
            borderBottom: '1px solid var(--border-subtle)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '24px', height: '24px', borderRadius: 'var(--r-sm)',
                background: 'var(--accent-500)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                  stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                  <path d="M2 17l10 5 10-5"/>
                  <path d="M2 12l10 5 10-5"/>
                </svg>
              </div>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                DevOS
              </span>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-500)', fontFamily: 'var(--font-mono)' }}>
                {state.xp.toLocaleString()} XP
              </span>
              <button
                onClick={toggleTheme}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--text-tertiary)' }}
              >
                {theme === 'dark' ? '○' : '●'}
              </button>
            </div>
          </div>
        )}

        {pages[page] || pages.overview}
      </main>

      {mobile && <MobileNav active={page} onNav={setPage} />}

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  )
}

export default App
