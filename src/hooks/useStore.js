import { useState, useCallback, useEffect } from 'react'
import { getInitialState } from '../data/initialState.js'
import { genId } from '../utils/idUtils.js'
import { today } from '../utils/dateUtils.js'

const KEY = 'devos_v3'

const load = () => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : getInitialState()
  } catch {
    return getInitialState()
  }
}

const persist = (state) => {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {}
}

export const useStore = () => {
  const [state, _set] = useState(load)

  const set = useCallback((updater) => {
    _set((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
      persist(next)
      return next
    })
  }, [])

  useEffect(() => { persist(state) }, [state])

  // ── Settings ───────────────────────────────────────────────
  const updateSettings = useCallback((patch) => {
    set((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
  }, [set])

  // ── XP & Streak ────────────────────────────────────────────
  const addXp = useCallback((amount) => {
    set((s) => ({ ...s, xp: s.xp + amount }))
  }, [set])

  const refreshStreak = useCallback(() => {
    set((s) => {
      const t = today()
      if (s.lastActiveDate === t) return s
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yStr = yesterday.toISOString().split('T')[0]
      const newStreak = s.lastActiveDate === yStr ? s.streak + 1 : 1
      return { ...s, streak: newStreak, lastActiveDate: t }
    })
  }, [set])

  // ── Topics ─────────────────────────────────────────────────
  const completeTopic = useCallback((levelId, topic, xpReward) => {
    set((s) => {
      if ((s.completedTopics[levelId] || []).includes(topic)) return s
      return {
        ...s,
        xp: s.xp + xpReward,
        completedTopics: {
          ...s.completedTopics,
          [levelId]: [...(s.completedTopics[levelId] || []), topic],
        },
      }
    })
  }, [set])

  const uncompleteTopic = useCallback((levelId, topic) => {
    set((s) => ({
      ...s,
      completedTopics: {
        ...s.completedTopics,
        [levelId]: (s.completedTopics[levelId] || []).filter((t) => t !== topic),
      },
    }))
  }, [set])

  // ── Tasks ──────────────────────────────────────────────────
  const addTask = useCallback((data) => {
    set((s) => ({
      ...s,
      tasks: [
        ...s.tasks,
        { ...data, id: data.id || genId('t'), status: data.status || 'Pending', createdAt: today() },
      ],
    }))
  }, [set])

  const addTasksBulk = useCallback((taskArray) => {
    set((s) => ({
      ...s,
      tasks: [
        ...s.tasks,
        ...taskArray.map((data) => ({
          ...data,
          id:        data.id || genId('t'),
          status:    data.status || 'Pending',
          createdAt: today(),
        })),
      ],
    }))
  }, [set])

  const updateTask = useCallback((id, patch) => {
    set((s) => ({ ...s, tasks: s.tasks.map((t) => t.id === id ? { ...t, ...patch } : t) }))
  }, [set])

  const completeTask = useCallback((id) => {
    set((s) => {
      const task = s.tasks.find((t) => t.id === id)
      if (!task || task.status === 'Done') return s
      return {
        ...s,
        xp: s.xp + (task.xpReward || 0),
        tasks: s.tasks.map((t) => t.id === id ? { ...t, status: 'Done' } : t),
      }
    })
  }, [set])

  const deleteTask = useCallback((id) => {
    set((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }))
  }, [set])

  // ── Jobs ───────────────────────────────────────────────────
  const addJob = useCallback((data) => {
    set((s) => ({
      ...s,
      jobs: [{ ...data, id: genId('j'), dateApplied: data.dateApplied || today() }, ...s.jobs],
    }))
  }, [set])

  const updateJob = useCallback((id, patch) => {
    set((s) => ({ ...s, jobs: s.jobs.map((j) => j.id === id ? { ...j, ...patch } : j) }))
  }, [set])

  const deleteJob = useCallback((id) => {
    set((s) => ({ ...s, jobs: s.jobs.filter((j) => j.id !== id) }))
  }, [set])

  // ── Health ─────────────────────────────────────────────────
  const logHealth = useCallback((data) => {
    set((s) => {
      const idx = s.healthLogs.findIndex((l) => l.date === data.date)
      if (idx >= 0) {
        const updated = [...s.healthLogs]
        updated[idx] = { ...data, id: updated[idx].id }
        return { ...s, healthLogs: updated, xp: s.xp + 10 }
      }
      return {
        ...s,
        healthLogs: [{ ...data, id: genId('h') }, ...s.healthLogs].slice(0, 120),
        xp: s.xp + 10,
      }
    })
  }, [set])

  const logMental = useCallback((data) => {
    set((s) => {
      const idx = s.mentalLogs.findIndex((l) => l.date === data.date)
      if (idx >= 0) {
        const updated = [...s.mentalLogs]
        updated[idx] = { ...data, id: updated[idx].id }
        return { ...s, mentalLogs: updated }
      }
      return { ...s, mentalLogs: [{ ...data, id: genId('m') }, ...s.mentalLogs].slice(0, 120) }
    })
  }, [set])

  // ── Study Hours ────────────────────────────────────────────
  const logStudyHours = useCallback((date, hours) => {
    set((s) => {
      const idx = s.studyHoursLog.findIndex((l) => l.date === date)
      if (idx >= 0) {
        const updated = [...s.studyHoursLog]
        updated[idx] = { date, hours }
        return { ...s, studyHoursLog: updated }
      }
      return { ...s, studyHoursLog: [...s.studyHoursLog, { date, hours }].slice(-120) }
    })
  }, [set])

  // ── Plans ──────────────────────────────────────────────────
  const addPlan = useCallback((plan) => {
    set((s) => ({
      ...s,
      plans: [
        { ...plan, id: plan.id || genId('plan'), createdAt: today(), updatedAt: today() },
        ...(s.plans || []),
      ],
      activePlanId: plan.id || s.activePlanId,
    }))
  }, [set])

  const updatePlan = useCallback((id, patch) => {
    set((s) => ({
      ...s,
      plans: (s.plans || []).map((p) =>
        p.id === id ? { ...p, ...patch, updatedAt: today() } : p
      ),
    }))
  }, [set])

  const deletePlan = useCallback((id) => {
    set((s) => {
      const remaining = (s.plans || []).filter((p) => p.id !== id)
      return {
        ...s,
        plans: remaining,
        activePlanId: s.activePlanId === id ? (remaining[0]?.id || null) : s.activePlanId,
        // Remove tasks that were generated from this plan
        tasks: s.tasks.filter((t) => t.planId !== id),
      }
    })
  }, [set])

  const setActivePlan = useCallback((id) => {
    set((s) => ({ ...s, activePlanId: id }))
  }, [set])

  // ── Plan week: mark started + push tasks to task manager ───
  /**
   * startPlanWeek(planId, weekIndex, generatedTasks)
   *
   * 1. Marks plan.weeks[weekIndex].started = true
   * 2. Bulk-inserts the generated daily tasks into state.tasks
   * 3. Persists everything atomically
   */
  const startPlanWeek = useCallback((planId, weekIndex, generatedTasks) => {
    set((s) => {
      // Mark week as started in plan
      const plans = (s.plans || []).map((p) => {
        if (p.id !== planId) return p
        const weeks = p.weeks.map((w, i) =>
          i === weekIndex ? { ...w, started: true } : w
        )
        return { ...p, weeks, updatedAt: today() }
      })

      // Merge new tasks (skip any already injected for this week)
      const existingForWeek = s.tasks.filter(
        (t) => t.planId === planId && t.planWeekIndex === weekIndex
      )
      const tasksToAdd = existingForWeek.length > 0 ? [] : generatedTasks

      return {
        ...s,
        plans,
        tasks: [
          ...s.tasks,
          ...tasksToAdd.map((t) => ({
            ...t,
            id:        t.id || genId('t'),
            status:    'Pending',
            createdAt: today(),
          })),
        ],
      }
    })
  }, [set])

  // ── Plan week tasks (inline editing) ──────────────────────
  const togglePlanWeekTask = useCallback((planId, weekIndex, taskId) => {
    set((s) => ({
      ...s,
      plans: (s.plans || []).map((p) => {
        if (p.id !== planId) return p
        const weeks = p.weeks.map((w, i) => {
          if (i !== weekIndex) return w
          return {
            ...w,
            dailyTasks: w.dailyTasks.map((t) =>
              t.id === taskId ? { ...t, done: !t.done } : t
            ),
          }
        })
        return { ...p, weeks, updatedAt: today() }
      }),
    }))
  }, [set])

  const addPlanWeekTask = useCallback((planId, weekIndex, text) => {
    set((s) => ({
      ...s,
      plans: (s.plans || []).map((p) => {
        if (p.id !== planId) return p
        const weeks = p.weeks.map((w, i) => {
          if (i !== weekIndex) return w
          return {
            ...w,
            dailyTasks: [
              ...w.dailyTasks,
              { id: genId('wt'), text, type: 'practice', done: false, xpReward: 50, priority: 'Medium' },
            ],
          }
        })
        return { ...p, weeks, updatedAt: today() }
      }),
    }))
  }, [set])

  const removePlanWeekTask = useCallback((planId, weekIndex, taskId) => {
    set((s) => ({
      ...s,
      plans: (s.plans || []).map((p) => {
        if (p.id !== planId) return p
        const weeks = p.weeks.map((w, i) => {
          if (i !== weekIndex) return w
          return { ...w, dailyTasks: w.dailyTasks.filter((t) => t.id !== taskId) }
        })
        return { ...p, weeks, updatedAt: today() }
      }),
    }))
  }, [set])

  return {
    state,
    updateSettings,
    addXp,
    refreshStreak,
    completeTopic,
    uncompleteTopic,
    addTask,
    addTasksBulk,
    updateTask,
    completeTask,
    deleteTask,
    addJob,
    updateJob,
    deleteJob,
    logHealth,
    logMental,
    logStudyHours,
    addPlan,
    updatePlan,
    deletePlan,
    setActivePlan,
    startPlanWeek,
    togglePlanWeekTask,
    addPlanWeekTask,
    removePlanWeekTask,
  }
}
