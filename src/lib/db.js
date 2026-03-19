/**
 * db.js — Supabase CRUD layer
 *
 * Every function follows this pattern:
 *   1. Try Supabase if enabled
 *   2. Throw a typed Error on failure (caller decides how to handle)
 *   3. Return plain JS objects (no Supabase types leak out)
 *
 * Snake_case ↔ camelCase conversions happen here so React code
 * never touches database column names directly.
 */

import { supabase, isSupabaseEnabled } from './supabase.js'

// ─── Helpers ──────────────────────────────────────────────────

const guard = () => {
  if (!isSupabaseEnabled) throw new Error('Supabase not configured')
}

const handleError = (error, context) => {
  console.error(`[db] ${context}:`, error?.message || error)
  throw new Error(`${context}: ${error?.message || 'Unknown error'}`)
}

// Convert Supabase profile row → app profile object
const toProfile = (row) => ({
  id:          row.id,
  email:       row.email,
  displayName: row.display_name,
  avatarUrl:   row.avatar_url,
  xp:          row.xp ?? 0,
  streak:      row.streak ?? 0,
  lastActive:  row.last_active,
  theme:       row.theme ?? 'light',
  createdAt:   row.created_at,
})

const toTask = (row) => ({
  id:            row.id,
  title:         row.title,
  category:      row.category,
  priority:      row.priority,
  status:        row.status,
  deadline:      row.deadline,
  xpReward:      row.xp_reward,
  notes:         row.notes,
  planId:        row.plan_id,
  planWeekIndex: row.plan_week_index,
  planWeekTitle: row.plan_week_title,
  taskType:      row.task_type,
  createdAt:     row.created_at,
})

const toJob = (row) => ({
  id:          row.id,
  company:     row.company,
  role:        row.role,
  status:      row.status,
  dateApplied: row.date_applied,
  notes:       row.notes,
  createdAt:   row.created_at,
})

const toHealthLog = (row) => ({
  id:           row.id,
  date:         row.date,
  sleepTime:    row.sleep_time,
  wakeTime:     row.wake_time,
  sleepQuality: row.sleep_quality,
  walkMinutes:  row.walk_minutes,
  exercised:    row.exercised,
  waterLitres:  row.water_litres,
  sunlight:     row.sunlight,
  energyLevel:  row.energy_level,
  moodLevel:    row.mood_level,
})

const toMentalLog = (row) => ({
  id:               row.id,
  date:             row.date,
  reflection:       row.reflection,
  stressLevel:      row.stress_level,
  overthinkingNote: row.overthinking_note,
  goalClarity:      row.goal_clarity,
  gratitude:        row.gratitude,
})

const toPlannerWeekTask = (row) => ({
  id:       row.id,
  type:     row.type,
  text:     row.text,
  xpReward: row.xp_reward,
  priority: row.priority,
  done:     row.done,
})

const toPlannerWeek = (row, tasks = []) => ({
  id:           row.id,
  week:         row.week_number,
  title:        row.title,
  phase:        row.phase,
  subtopics:    row.subtopics ?? [],
  project:      row.project,
  checkpoint:   row.checkpoint,
  hoursPlanned: row.hours_planned,
  started:      row.started,
  dailyTasks:   tasks,
})

const toPlanner = (row, weeks = []) => ({
  id:                    row.id,
  title:                 row.title,
  topic:                 row.topic,
  level:                 row.level,
  goals:                 row.goals ?? [],
  dailyHours:            row.daily_hours,
  duration:              row.duration,
  durationUnit:          row.duration_unit,
  totalWeeks:            row.total_weeks,
  overview:              row.overview,
  milestones:            row.milestones ?? [],
  revisionStrategy:      row.revision_strategy,
  projectSuggestions:    row.project_suggestions ?? [],
  practiceExercises:     row.practice_exercises ?? [],
  isAI:                  row.is_ai,
  isDefault:             row.is_default,
  isActive:              row.is_active,
  requireWeekCompletion: row.require_week_completion,
  createdAt:             row.created_at,
  updatedAt:             row.updated_at,
  weeks,
})

// ─────────────────────────────────────────────────────────────
// PROFILES
// ─────────────────────────────────────────────────────────────

export const getProfile = async (userId) => {
  guard()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) handleError(error, 'getProfile')
  return toProfile(data)
}

export const updateProfile = async (userId, patch) => {
  guard()
  const row = {}
  if (patch.displayName !== undefined) row.display_name = patch.displayName
  if (patch.xp          !== undefined) row.xp           = patch.xp
  if (patch.streak      !== undefined) row.streak        = patch.streak
  if (patch.lastActive  !== undefined) row.last_active   = patch.lastActive
  if (patch.theme       !== undefined) row.theme         = patch.theme

  const { data, error } = await supabase
    .from('profiles')
    .update(row)
    .eq('id', userId)
    .select()
    .single()
  if (error) handleError(error, 'updateProfile')
  return toProfile(data)
}

// ─────────────────────────────────────────────────────────────
// COMPLETED TOPICS
// ─────────────────────────────────────────────────────────────

export const getCompletedTopics = async (userId) => {
  guard()
  const { data, error } = await supabase
    .from('completed_topics')
    .select('level_id, topic')
    .eq('user_id', userId)
  if (error) handleError(error, 'getCompletedTopics')
  // Return as { levelId: [topics] } map matching existing app shape
  const map = {}
  for (const row of data) {
    if (!map[row.level_id]) map[row.level_id] = []
    map[row.level_id].push(row.topic)
  }
  return map
}

export const addCompletedTopic = async (userId, levelId, topic) => {
  guard()
  const { error } = await supabase
    .from('completed_topics')
    .insert({ user_id: userId, level_id: levelId, topic })
  if (error && error.code !== '23505') handleError(error, 'addCompletedTopic') // ignore duplicate
}

export const removeCompletedTopic = async (userId, levelId, topic) => {
  guard()
  const { error } = await supabase
    .from('completed_topics')
    .delete()
    .eq('user_id', userId)
    .eq('level_id', levelId)
    .eq('topic', topic)
  if (error) handleError(error, 'removeCompletedTopic')
}

// ─────────────────────────────────────────────────────────────
// TASKS
// ─────────────────────────────────────────────────────────────

export const getTasks = async (userId) => {
  guard()
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) handleError(error, 'getTasks')
  return data.map(toTask)
}

export const createTask = async (userId, task) => {
  guard()
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id:         userId,
      title:           task.title,
      category:        task.category  ?? 'Learning',
      priority:        task.priority  ?? 'Medium',
      status:          task.status    ?? 'Pending',
      deadline:        task.deadline  ?? null,
      xp_reward:       task.xpReward  ?? 50,
      notes:           task.notes     ?? null,
      plan_id:         task.planId    ?? null,
      plan_week_index: task.planWeekIndex ?? null,
      plan_week_title: task.planWeekTitle ?? null,
      task_type:       task.taskType  ?? null,
    })
    .select()
    .single()
  if (error) handleError(error, 'createTask')
  return toTask(data)
}

export const createTasksBulk = async (userId, tasks) => {
  guard()
  if (!tasks.length) return []
  const rows = tasks.map((task) => ({
    user_id:         userId,
    title:           task.title,
    category:        task.category  ?? 'Learning',
    priority:        task.priority  ?? 'Medium',
    status:          task.status    ?? 'Pending',
    deadline:        task.deadline  ?? null,
    xp_reward:       task.xpReward  ?? 50,
    notes:           task.notes     ?? null,
    plan_id:         task.planId    ?? null,
    plan_week_index: task.planWeekIndex ?? null,
    plan_week_title: task.planWeekTitle ?? null,
    task_type:       task.taskType  ?? null,
  }))
  const { data, error } = await supabase.from('tasks').insert(rows).select()
  if (error) handleError(error, 'createTasksBulk')
  return data.map(toTask)
}

export const updateTask = async (taskId, patch) => {
  guard()
  const row = {}
  if (patch.status   !== undefined) row.status   = patch.status
  if (patch.title    !== undefined) row.title     = patch.title
  if (patch.priority !== undefined) row.priority  = patch.priority
  if (patch.deadline !== undefined) row.deadline  = patch.deadline
  if (patch.notes    !== undefined) row.notes     = patch.notes
  if (patch.category !== undefined) row.category  = patch.category
  if (patch.xpReward !== undefined) row.xp_reward = patch.xpReward

  const { data, error } = await supabase
    .from('tasks')
    .update(row)
    .eq('id', taskId)
    .select()
    .single()
  if (error) handleError(error, 'updateTask')
  return toTask(data)
}

export const deleteTask = async (taskId) => {
  guard()
  const { error } = await supabase.from('tasks').delete().eq('id', taskId)
  if (error) handleError(error, 'deleteTask')
}

export const deleteTasksByPlanId = async (planId) => {
  guard()
  const { error } = await supabase.from('tasks').delete().eq('plan_id', planId)
  if (error) handleError(error, 'deleteTasksByPlanId')
}

// ─────────────────────────────────────────────────────────────
// JOBS
// ─────────────────────────────────────────────────────────────

export const getJobs = async (userId) => {
  guard()
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) handleError(error, 'getJobs')
  return data.map(toJob)
}

export const createJob = async (userId, job) => {
  guard()
  const { data, error } = await supabase
    .from('jobs')
    .insert({
      user_id:      userId,
      company:      job.company,
      role:         job.role,
      status:       job.status      ?? 'Applied',
      date_applied: job.dateApplied ?? new Date().toISOString().split('T')[0],
      notes:        job.notes       ?? null,
    })
    .select()
    .single()
  if (error) handleError(error, 'createJob')
  return toJob(data)
}

export const updateJob = async (jobId, patch) => {
  guard()
  const row = {}
  if (patch.company     !== undefined) row.company      = patch.company
  if (patch.role        !== undefined) row.role         = patch.role
  if (patch.status      !== undefined) row.status       = patch.status
  if (patch.dateApplied !== undefined) row.date_applied = patch.dateApplied
  if (patch.notes       !== undefined) row.notes        = patch.notes

  const { data, error } = await supabase
    .from('jobs')
    .update(row)
    .eq('id', jobId)
    .select()
    .single()
  if (error) handleError(error, 'updateJob')
  return toJob(data)
}

export const deleteJob = async (jobId) => {
  guard()
  const { error } = await supabase.from('jobs').delete().eq('id', jobId)
  if (error) handleError(error, 'deleteJob')
}

// ─────────────────────────────────────────────────────────────
// HEALTH & MENTAL LOGS
// ─────────────────────────────────────────────────────────────

export const getHealthLogs = async (userId, limit = 30) => {
  guard()
  const { data, error } = await supabase
    .from('health_logs')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(limit)
  if (error) handleError(error, 'getHealthLogs')
  return data.map(toHealthLog)
}

export const upsertHealthLog = async (userId, log) => {
  guard()
  const { data, error } = await supabase
    .from('health_logs')
    .upsert({
      user_id:       userId,
      date:          log.date,
      sleep_time:    log.sleepTime    ?? null,
      wake_time:     log.wakeTime     ?? null,
      sleep_quality: log.sleepQuality ?? null,
      walk_minutes:  log.walkMinutes  ?? 0,
      exercised:     log.exercised    ?? false,
      water_litres:  log.waterLitres  ?? null,
      sunlight:      log.sunlight     ?? false,
      energy_level:  log.energyLevel  ?? null,
      mood_level:    log.moodLevel    ?? null,
    }, { onConflict: 'user_id,date' })
    .select()
    .single()
  if (error) handleError(error, 'upsertHealthLog')
  return toHealthLog(data)
}

export const getMentalLogs = async (userId, limit = 30) => {
  guard()
  const { data, error } = await supabase
    .from('mental_logs')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(limit)
  if (error) handleError(error, 'getMentalLogs')
  return data.map(toMentalLog)
}

export const upsertMentalLog = async (userId, log) => {
  guard()
  const { data, error } = await supabase
    .from('mental_logs')
    .upsert({
      user_id:          userId,
      date:             log.date,
      reflection:       log.reflection       ?? null,
      stress_level:     log.stressLevel      ?? null,
      overthinking_note:log.overthinkingNote ?? null,
      goal_clarity:     log.goalClarity      ?? null,
      gratitude:        log.gratitude        ?? null,
    }, { onConflict: 'user_id,date' })
    .select()
    .single()
  if (error) handleError(error, 'upsertMentalLog')
  return toMentalLog(data)
}

export const getStudyHours = async (userId, limit = 90) => {
  guard()
  const { data, error } = await supabase
    .from('study_hours')
    .select('date, hours')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(limit)
  if (error) handleError(error, 'getStudyHours')
  return data.map((r) => ({ date: r.date, hours: r.hours }))
}

export const upsertStudyHours = async (userId, date, hours) => {
  guard()
  const { error } = await supabase
    .from('study_hours')
    .upsert({ user_id: userId, date, hours }, { onConflict: 'user_id,date' })
  if (error) handleError(error, 'upsertStudyHours')
}

// ─────────────────────────────────────────────────────────────
// PLANNERS — full read (with weeks + week tasks)
// ─────────────────────────────────────────────────────────────

export const getPlanners = async (userId) => {
  guard()
  const { data: planRows, error: planErr } = await supabase
    .from('planners')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (planErr) handleError(planErr, 'getPlanners')
  if (!planRows.length) return []

  const planIds = planRows.map((p) => p.id)

  const { data: weekRows, error: weekErr } = await supabase
    .from('planner_weeks')
    .select('*')
    .in('planner_id', planIds)
    .order('week_number', { ascending: true })
  if (weekErr) handleError(weekErr, 'getPlanners:weeks')

  const weekIds = weekRows.map((w) => w.id)
  let taskRows = []
  if (weekIds.length) {
    const { data: tr, error: te } = await supabase
      .from('planner_week_tasks')
      .select('*')
      .in('week_id', weekIds)
      .order('sort_order', { ascending: true })
    if (te) handleError(te, 'getPlanners:week_tasks')
    taskRows = tr
  }

  // Assemble
  return planRows.map((planRow) => {
    const weeks = weekRows
      .filter((w) => w.planner_id === planRow.id)
      .map((weekRow) => {
        const tasks = taskRows
          .filter((t) => t.week_id === weekRow.id)
          .map(toPlannerWeekTask)
        return toPlannerWeek(weekRow, tasks)
      })
    return toPlanner(planRow, weeks)
  })
}

export const createPlanner = async (userId, plan) => {
  guard()
  // 1. Insert planner header
  const { data: planRow, error: planErr } = await supabase
    .from('planners')
    .insert({
      user_id:                userId,
      title:                  plan.title,
      topic:                  plan.topic,
      level:                  plan.level,
      goals:                  plan.goals              ?? [],
      daily_hours:            plan.dailyHours         ?? 2,
      duration:               plan.duration           ?? 8,
      duration_unit:          plan.durationUnit       ?? 'Weeks',
      total_weeks:            plan.totalWeeks         ?? plan.weeks?.length ?? 0,
      overview:               plan.overview           ?? null,
      milestones:             plan.milestones         ?? [],
      revision_strategy:      plan.revisionStrategy   ?? null,
      project_suggestions:    plan.projectSuggestions ?? [],
      practice_exercises:     plan.practiceExercises  ?? [],
      is_ai:                  plan.isAI               ?? false,
      is_default:             plan.isDefault          ?? false,
      is_active:              plan.isActive           ?? false,
      require_week_completion:plan.requireWeekCompletion ?? false,
    })
    .select()
    .single()
  if (planErr) handleError(planErr, 'createPlanner')

  // 2. Insert weeks
  const weeks = plan.weeks ?? []
  if (!weeks.length) return toPlanner(planRow, [])

  const weekInserts = weeks.map((w) => ({
    planner_id:   planRow.id,
    user_id:      userId,
    week_number:  w.week,
    title:        w.title,
    phase:        w.phase        ?? null,
    subtopics:    w.subtopics    ?? [],
    project:      w.project      ?? null,
    checkpoint:   w.checkpoint   ?? null,
    hours_planned:w.hoursPlanned ?? null,
    started:      w.started      ?? false,
  }))

  const { data: weekRows, error: weekErr } = await supabase
    .from('planner_weeks')
    .insert(weekInserts)
    .select()
  if (weekErr) handleError(weekErr, 'createPlanner:weeks')

  // 3. Insert week tasks
  const taskInserts = []
  weekRows.forEach((weekRow, i) => {
    const planWeek = weeks[i]
    ;(planWeek.dailyTasks ?? []).forEach((t, j) => {
      taskInserts.push({
        week_id:    weekRow.id,
        user_id:    userId,
        type:       t.type      ?? 'practice',
        text:       t.text,
        xp_reward:  t.xpReward  ?? 60,
        priority:   t.priority  ?? 'Medium',
        done:       t.done      ?? false,
        sort_order: j,
      })
    })
  })

  let savedTaskRows = []
  if (taskInserts.length) {
    const { data: tr, error: te } = await supabase
      .from('planner_week_tasks')
      .insert(taskInserts)
      .select()
    if (te) handleError(te, 'createPlanner:week_tasks')
    savedTaskRows = tr
  }

  // Assemble and return
  const savedWeeks = weekRows.map((weekRow, i) => {
    const tasks = savedTaskRows
      .filter((t) => t.week_id === weekRow.id)
      .map(toPlannerWeekTask)
    return toPlannerWeek(weekRow, tasks)
  })
  return toPlanner(planRow, savedWeeks)
}

export const updatePlannerHeader = async (plannerId, patch) => {
  guard()
  const row = {}
  if (patch.title                  !== undefined) row.title                   = patch.title
  if (patch.isActive               !== undefined) row.is_active               = patch.isActive
  if (patch.requireWeekCompletion  !== undefined) row.require_week_completion = patch.requireWeekCompletion
  if (patch.overview               !== undefined) row.overview                = patch.overview

  const { error } = await supabase.from('planners').update(row).eq('id', plannerId)
  if (error) handleError(error, 'updatePlannerHeader')
}

export const deletePlanner = async (plannerId) => {
  guard()
  // Cascade handles weeks + week_tasks
  const { error } = await supabase.from('planners').delete().eq('id', plannerId)
  if (error) handleError(error, 'deletePlanner')
}

export const markWeekStarted = async (weekDbId) => {
  guard()
  const { error } = await supabase
    .from('planner_weeks')
    .update({ started: true })
    .eq('id', weekDbId)
  if (error) handleError(error, 'markWeekStarted')
}

export const toggleWeekTask = async (taskId, done) => {
  guard()
  const { error } = await supabase
    .from('planner_week_tasks')
    .update({ done })
    .eq('id', taskId)
  if (error) handleError(error, 'toggleWeekTask')
}

export const addWeekTask = async (weekId, userId, text) => {
  guard()
  const { data, error } = await supabase
    .from('planner_week_tasks')
    .insert({ week_id: weekId, user_id: userId, type: 'practice', text, xp_reward: 50, priority: 'Medium', done: false, sort_order: 999 })
    .select()
    .single()
  if (error) handleError(error, 'addWeekTask')
  return toPlannerWeekTask(data)
}

export const removeWeekTask = async (taskId) => {
  guard()
  const { error } = await supabase.from('planner_week_tasks').delete().eq('id', taskId)
  if (error) handleError(error, 'removeWeekTask')
}

export const setAllPlannersInactive = async (userId) => {
  guard()
  const { error } = await supabase
    .from('planners')
    .update({ is_active: false })
    .eq('user_id', userId)
  if (error) handleError(error, 'setAllPlannersInactive')
}
