/**
 * useData.js — Unified data layer hook
 *
 * When Supabase is configured and user is authenticated:
 *   → reads/writes go to Supabase database
 *
 * When Supabase is not configured (dev without .env) or user is not
 * authenticated (guest mode):
 *   → reads/writes go to localStorage (existing useStore behaviour)
 *
 * Components import only useData — they never know which backend is active.
 */

import { useState, useCallback, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useStore } from './useStore.js'
import { isSupabaseEnabled } from '../lib/supabase.js'
import * as db from '../lib/db.js'
import { today } from '../utils/dateUtils.js'
import { genId } from '../utils/idUtils.js'

export const useData = () => {
  const auth       = useAuth()
  const localStore = useStore()

  const useSupabase = isSupabaseEnabled && auth.isAuthenticated
  const userId      = auth.user?.id

  // ── Remote state (Supabase mode) ────────────────────────────
  const [remoteState, setRemoteState] = useState({
    loaded:          false,
    profile:         null,
    tasks:           [],
    jobs:            [],
    healthLogs:      [],
    mentalLogs:      [],
    studyHoursLog:   [],
    completedTopics: {},
    plans:           [],
    activePlanId:    null,
    xp:              0,
    streak:          0,
    lastActiveDate:  null,
  })

  const [remoteLoading, setRemoteLoading] = useState(false)
  const loadedRef = useRef(false)
  const prevUserIdRef = useRef(null)

  // ── Load all data from Supabase on mount / auth change ──────
  useEffect(() => {
    // Reset if user changed (logout → login as different user)
    if (prevUserIdRef.current !== userId) {
      loadedRef.current = false
      prevUserIdRef.current = userId
    }
    if (!useSupabase || loadedRef.current) return

    const load = async () => {
      setRemoteLoading(true)
      console.log('[useData] Loading data for user:', userId)
      try {
        const [profile, tasks, jobs, healthLogs, mentalLogs, studyHoursLog, completedTopics, plans] =
          await Promise.all([
            db.getProfile(userId),
            db.getTasks(userId),
            db.getJobs(userId),
            db.getHealthLogs(userId),
            db.getMentalLogs(userId),
            db.getStudyHours(userId),
            db.getCompletedTopics(userId),
            db.getPlanners(userId),
          ])

        const activePlan = plans.find((p) => p.isActive) ?? plans[0] ?? null

        console.log('[useData] Loaded:', { tasks: tasks.length, jobs: jobs.length, plans: plans.length, xp: profile.xp })

        setRemoteState({
          loaded:          true,
          profile,
          tasks,
          jobs,
          healthLogs,
          mentalLogs,
          studyHoursLog,
          completedTopics,
          plans,
          activePlanId:    activePlan?.id ?? null,
          xp:              profile.xp,
          streak:          profile.streak,
          lastActiveDate:  profile.lastActive,
        })

        loadedRef.current = true
      } catch (err) {
        console.error('[useData] Failed to load remote data:', err.message)
        // Still mark as loaded so UI shows (empty state) rather than spinner forever
        setRemoteState((prev) => ({ ...prev, loaded: true }))
        loadedRef.current = true
      } finally {
        setRemoteLoading(false)
      }
    }

    load()
  }, [useSupabase, userId])

  // ── Determine which state to expose ────────────────────────
  const state = useSupabase ? remoteState : localStore.state
  const loading = useSupabase ? (!remoteState.loaded && remoteLoading) : false

  // ── Helper: update remote state slice ──────────────────────
  const patchRemote = useCallback((patch) => {
    setRemoteState((prev) => ({ ...prev, ...patch }))
  }, [])

  // ─────────────────────────────────────────────────────────────
  // XP & STREAK
  // ─────────────────────────────────────────────────────────────

  const addXp = useCallback(async (amount) => {
    if (!useSupabase) { localStore.addXp(amount); return }
    const newXp = (remoteState.xp || 0) + amount
    patchRemote({ xp: newXp })
    try { await db.updateProfile(userId, { xp: newXp }) } catch (err) { console.error('[addXp]', err) }
  }, [useSupabase, remoteState.xp, userId, patchRemote, localStore])

  const refreshStreak = useCallback(async () => {
    if (!useSupabase) { localStore.refreshStreak(); return }
    const t = today()
    if (remoteState.lastActiveDate === t) return
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
    const yStr = yesterday.toISOString().split('T')[0]
    const newStreak = remoteState.lastActiveDate === yStr ? (remoteState.streak || 0) + 1 : 1
    patchRemote({ streak: newStreak, lastActiveDate: t })
    try { await db.updateProfile(userId, { streak: newStreak, lastActive: t }) } catch (err) { console.error('[refreshStreak]', err) }
  }, [useSupabase, remoteState.lastActiveDate, remoteState.streak, userId, patchRemote, localStore])

  // ─────────────────────────────────────────────────────────────
  // TOPICS
  // ─────────────────────────────────────────────────────────────

  const completeTopic = useCallback(async (levelId, topic, xpReward) => {
    if (!useSupabase) { localStore.completeTopic(levelId, topic, xpReward); return }
    const already = (remoteState.completedTopics[levelId] || []).includes(topic)
    if (already) return
    const newTopics = {
      ...remoteState.completedTopics,
      [levelId]: [...(remoteState.completedTopics[levelId] || []), topic],
    }
    const newXp = remoteState.xp + xpReward
    patchRemote({ completedTopics: newTopics, xp: newXp })
    try {
      await Promise.all([
        db.addCompletedTopic(userId, levelId, topic),
        db.updateProfile(userId, { xp: newXp }),
      ])
    } catch (err) { console.error('[completeTopic]', err) }
  }, [useSupabase, remoteState.completedTopics, remoteState.xp, userId, patchRemote, localStore])

  const uncompleteTopic = useCallback(async (levelId, topic) => {
    if (!useSupabase) { localStore.uncompleteTopic(levelId, topic); return }
    const newTopics = {
      ...remoteState.completedTopics,
      [levelId]: (remoteState.completedTopics[levelId] || []).filter((t) => t !== topic),
    }
    patchRemote({ completedTopics: newTopics })
    try { await db.removeCompletedTopic(userId, levelId, topic) } catch (err) { console.error('[uncompleteTopic]', err) }
  }, [useSupabase, remoteState.completedTopics, userId, patchRemote, localStore])

  // ─────────────────────────────────────────────────────────────
  // TASKS
  // ─────────────────────────────────────────────────────────────

  const addTask = useCallback(async (taskData) => {
    if (!useSupabase) { localStore.addTask(taskData); return }
    try {
      const created = await db.createTask(userId, taskData)
      patchRemote({ tasks: [created, ...remoteState.tasks] })
      return created
    } catch (err) { console.error('[addTask]', err); throw err }
  }, [useSupabase, remoteState.tasks, userId, patchRemote, localStore])

  const addTasksBulk = useCallback(async (taskArray) => {
    if (!useSupabase) { localStore.addTasksBulk(taskArray); return }
    try {
      const created = await db.createTasksBulk(userId, taskArray)
      patchRemote({ tasks: [...created, ...remoteState.tasks] })
      return created
    } catch (err) { console.error('[addTasksBulk]', err); throw err }
  }, [useSupabase, remoteState.tasks, userId, patchRemote, localStore])

  const updateTask = useCallback(async (id, patch) => {
    if (!useSupabase) { localStore.updateTask(id, patch); return }
    patchRemote({ tasks: remoteState.tasks.map((t) => t.id === id ? { ...t, ...patch } : t) })
    try { await db.updateTask(id, patch) } catch (err) { console.error('[updateTask]', err) }
  }, [useSupabase, remoteState.tasks, patchRemote, localStore])

  const completeTask = useCallback(async (id) => {
    if (!useSupabase) { localStore.completeTask(id); return }
    const task = remoteState.tasks.find((t) => t.id === id)
    if (!task || task.status === 'Done') return
    const newXp = remoteState.xp + (task.xpReward || 0)
    patchRemote({
      tasks: remoteState.tasks.map((t) => t.id === id ? { ...t, status: 'Done' } : t),
      xp: newXp,
    })
    try {
      await Promise.all([
        db.updateTask(id, { status: 'Done' }),
        db.updateProfile(userId, { xp: newXp }),
      ])
    } catch (err) { console.error('[completeTask]', err) }
  }, [useSupabase, remoteState.tasks, remoteState.xp, userId, patchRemote, localStore])

  const deleteTask = useCallback(async (id) => {
    if (!useSupabase) { localStore.deleteTask(id); return }
    patchRemote({ tasks: remoteState.tasks.filter((t) => t.id !== id) })
    try { await db.deleteTask(id) } catch (err) { console.error('[deleteTask]', err) }
  }, [useSupabase, remoteState.tasks, patchRemote, localStore])

  // ─────────────────────────────────────────────────────────────
  // JOBS
  // ─────────────────────────────────────────────────────────────

  const addJob = useCallback(async (jobData) => {
    if (!useSupabase) { localStore.addJob(jobData); return }
    try {
      const created = await db.createJob(userId, jobData)
      patchRemote({ jobs: [created, ...remoteState.jobs] })
    } catch (err) { console.error('[addJob]', err); throw err }
  }, [useSupabase, remoteState.jobs, userId, patchRemote, localStore])

  const updateJob = useCallback(async (id, patch) => {
    if (!useSupabase) { localStore.updateJob(id, patch); return }
    patchRemote({ jobs: remoteState.jobs.map((j) => j.id === id ? { ...j, ...patch } : j) })
    try { await db.updateJob(id, patch) } catch (err) { console.error('[updateJob]', err) }
  }, [useSupabase, remoteState.jobs, patchRemote, localStore])

  const deleteJob = useCallback(async (id) => {
    if (!useSupabase) { localStore.deleteJob(id); return }
    patchRemote({ jobs: remoteState.jobs.filter((j) => j.id !== id) })
    try { await db.deleteJob(id) } catch (err) { console.error('[deleteJob]', err) }
  }, [useSupabase, remoteState.jobs, patchRemote, localStore])

  // ─────────────────────────────────────────────────────────────
  // HEALTH & MENTAL
  // ─────────────────────────────────────────────────────────────

  const logHealth = useCallback(async (logData) => {
    if (!useSupabase) { localStore.logHealth(logData); return }
    const saved = await db.upsertHealthLog(userId, logData).catch((e) => { console.error('[logHealth]', e); return logData })
    const newXp = remoteState.xp + 10
    patchRemote({
      healthLogs: [saved, ...remoteState.healthLogs.filter((l) => l.date !== logData.date)],
      xp: newXp,
    })
    db.updateProfile(userId, { xp: newXp }).catch(() => {})
  }, [useSupabase, remoteState.healthLogs, remoteState.xp, userId, patchRemote, localStore])

  const logMental = useCallback(async (logData) => {
    if (!useSupabase) { localStore.logMental(logData); return }
    const saved = await db.upsertMentalLog(userId, logData).catch((e) => { console.error('[logMental]', e); return logData })
    patchRemote({ mentalLogs: [saved, ...remoteState.mentalLogs.filter((l) => l.date !== logData.date)] })
  }, [useSupabase, remoteState.mentalLogs, userId, patchRemote, localStore])

  // ─────────────────────────────────────────────────────────────
  // SETTINGS
  // ─────────────────────────────────────────────────────────────

  const updateSettings = useCallback(async (patch) => {
    if (!useSupabase) { localStore.updateSettings(patch); return }
    patchRemote({ profile: { ...remoteState.profile, ...patch } })
    if (patch.theme) db.updateProfile(userId, { theme: patch.theme }).catch(() => {})
  }, [useSupabase, remoteState.profile, userId, patchRemote, localStore])

  // ─────────────────────────────────────────────────────────────
  // PLANNERS
  // ─────────────────────────────────────────────────────────────

  const addPlan = useCallback(async (plan) => {
    if (!useSupabase) { localStore.addPlan(plan); return }
    try {
      const created = await db.createPlanner(userId, plan)
      patchRemote({
        plans: [created, ...remoteState.plans],
        activePlanId: created.id,
      })
      return created
    } catch (err) { console.error('[addPlan]', err); throw err }
  }, [useSupabase, remoteState.plans, userId, patchRemote, localStore])

  const updatePlan = useCallback(async (id, patch) => {
    if (!useSupabase) { localStore.updatePlan(id, patch); return }
    patchRemote({ plans: remoteState.plans.map((p) => p.id === id ? { ...p, ...patch } : p) })
    try { await db.updatePlannerHeader(id, patch) } catch (err) { console.error('[updatePlan]', err) }
  }, [useSupabase, remoteState.plans, patchRemote, localStore])

  const deletePlan = useCallback(async (id) => {
    if (!useSupabase) { localStore.deletePlan(id); return }
    const remaining = remoteState.plans.filter((p) => p.id !== id)
    patchRemote({
      plans: remaining,
      activePlanId: remoteState.activePlanId === id ? (remaining[0]?.id ?? null) : remoteState.activePlanId,
      tasks: remoteState.tasks.filter((t) => t.planId !== id),
    })
    try {
      await Promise.all([db.deletePlanner(id), db.deleteTasksByPlanId(id)])
    } catch (err) { console.error('[deletePlan]', err) }
  }, [useSupabase, remoteState.plans, remoteState.activePlanId, remoteState.tasks, patchRemote, localStore])

  const setActivePlan = useCallback(async (id) => {
    if (!useSupabase) { localStore.setActivePlan(id); return }
    patchRemote({ activePlanId: id })
    try {
      await db.setAllPlannersInactive(userId)
      await db.updatePlannerHeader(id, { isActive: true })
      patchRemote({ plans: remoteState.plans.map((p) => ({ ...p, isActive: p.id === id })) })
    } catch (err) { console.error('[setActivePlan]', err) }
  }, [useSupabase, remoteState.plans, userId, patchRemote, localStore])

  const startPlanWeek = useCallback(async (planId, weekIndex, generatedTasks) => {
    if (!useSupabase) { localStore.startPlanWeek(planId, weekIndex, generatedTasks); return }

    // Find the DB week ID from plan
    const plan = remoteState.plans.find((p) => p.id === planId)
    const week = plan?.weeks?.[weekIndex]
    if (!week) return

    // Optimistic update — mark started in local state
    patchRemote({
      plans: remoteState.plans.map((p) => {
        if (p.id !== planId) return p
        const weeks = p.weeks.map((w, i) => i === weekIndex ? { ...w, started: true } : w)
        return { ...p, weeks }
      }),
    })

    try {
      // Only inject tasks if not already done
      const alreadyStarted = remoteState.tasks.some(
        (t) => t.planId === planId && t.planWeekIndex === weekIndex
      )
      if (!alreadyStarted && generatedTasks.length) {
        const created = await db.createTasksBulk(userId, generatedTasks)
        patchRemote({ tasks: [...created, ...remoteState.tasks] })
      }
      // Mark week started in DB (best-effort — week.id is the DB UUID)
      if (week.id) await db.markWeekStarted(week.id)
    } catch (err) { console.error('[startPlanWeek]', err) }
  }, [useSupabase, remoteState.plans, remoteState.tasks, userId, patchRemote, localStore])

  const togglePlanWeekTask = useCallback(async (planId, weekIndex, taskId) => {
    if (!useSupabase) { localStore.togglePlanWeekTask(planId, weekIndex, taskId); return }
    patchRemote({
      plans: remoteState.plans.map((p) => {
        if (p.id !== planId) return p
        const weeks = p.weeks.map((w, i) => {
          if (i !== weekIndex) return w
          return { ...w, dailyTasks: w.dailyTasks.map((t) => t.id === taskId ? { ...t, done: !t.done } : t) }
        })
        return { ...p, weeks }
      }),
    })
    const week = remoteState.plans.find((p) => p.id === planId)?.weeks?.[weekIndex]
    const task = week?.dailyTasks?.find((t) => t.id === taskId)
    if (task) db.toggleWeekTask(taskId, !task.done).catch(() => {})
  }, [useSupabase, remoteState.plans, patchRemote, localStore])

  const addPlanWeekTask = useCallback(async (planId, weekIndex, text) => {
    if (!useSupabase) { localStore.addPlanWeekTask(planId, weekIndex, text); return }
    const plan = remoteState.plans.find((p) => p.id === planId)
    const week = plan?.weeks?.[weekIndex]
    if (!week?.id) return
    try {
      const created = await db.addWeekTask(week.id, userId, text)
      patchRemote({
        plans: remoteState.plans.map((p) => {
          if (p.id !== planId) return p
          const weeks = p.weeks.map((w, i) => {
            if (i !== weekIndex) return w
            return { ...w, dailyTasks: [...w.dailyTasks, created] }
          })
          return { ...p, weeks }
        }),
      })
    } catch (err) { console.error('[addPlanWeekTask]', err) }
  }, [useSupabase, remoteState.plans, userId, patchRemote, localStore])

  const removePlanWeekTask = useCallback(async (planId, weekIndex, taskId) => {
    if (!useSupabase) { localStore.removePlanWeekTask(planId, weekIndex, taskId); return }
    patchRemote({
      plans: remoteState.plans.map((p) => {
        if (p.id !== planId) return p
        const weeks = p.weeks.map((w, i) => {
          if (i !== weekIndex) return w
          return { ...w, dailyTasks: w.dailyTasks.filter((t) => t.id !== taskId) }
        })
        return { ...p, weeks }
      }),
    })
    db.removeWeekTask(taskId).catch(() => {})
  }, [useSupabase, remoteState.plans, patchRemote, localStore])

  // ── Determine the active plan ID in both modes ──────────────
  const activePlanId = useSupabase ? remoteState.activePlanId : localStore.state.activePlanId

  // ── Derive theme from correct source ────────────────────────
  const theme = useSupabase
    ? (remoteState.profile?.theme ?? 'light')
    : (localStore.state.settings?.theme ?? 'light')

  return {
    // State
    state: {
      ...state,
      xp:              useSupabase ? remoteState.xp                : state.xp,
      streak:          useSupabase ? remoteState.streak             : state.streak,
      completedTopics: useSupabase ? remoteState.completedTopics    : state.completedTopics,
      tasks:           useSupabase ? remoteState.tasks              : state.tasks,
      jobs:            useSupabase ? remoteState.jobs               : state.jobs,
      healthLogs:      useSupabase ? remoteState.healthLogs         : state.healthLogs,
      mentalLogs:      useSupabase ? remoteState.mentalLogs         : state.mentalLogs,
      studyHoursLog:   useSupabase ? remoteState.studyHoursLog      : state.studyHoursLog,
      plans:           useSupabase ? remoteState.plans              : state.plans,
      activePlanId,
      settings: { theme },
    },
    loading,
    useSupabase,

    // Actions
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
    updateSettings,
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
