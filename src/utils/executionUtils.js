/**
 * executionUtils.js — Planner → Task Execution Engine
 * ─────────────────────────────────────────────────────────────
 * Converts weekly plan tasks into daily tasks distributed across
 * a calendar week. Handles XP assignment, deadlines, priority,
 * and links tasks back to their source plan + week.
 */

import { genId } from './idUtils.js'
import { today } from './dateUtils.js'

// ─── XP rules per task type ───────────────────────────────────
const TYPE_XP = {
  concept:        40,
  practice:       60,
  implementation: 80,
}

// ─── Priority rules per task type ────────────────────────────
const TYPE_PRIORITY = {
  concept:        'Medium',
  practice:       'High',
  implementation: 'High',
}

// ─── Day labels (0 = Monday) ──────────────────────────────────
const DAY_LABELS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/**
 * getWeekStartDate(offset = 0)
 * Returns the ISO date string of Monday this week (or next week with offset=1).
 */
export const getWeekStartDate = (offset = 0) => {
  const d = new Date()
  const day = d.getDay() // 0=Sun, 1=Mon...
  const diff = day === 0 ? -6 : 1 - day // distance to Monday
  d.setDate(d.getDate() + diff + offset * 7)
  return d.toISOString().split('T')[0]
}

/**
 * addDays(dateStr, n) → ISO date string
 */
const addDays = (dateStr, n) => {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

/**
 * distributeTasksAcrossDays(tasks, dailyHours)
 *
 * Distributes plan tasks intelligently across a 7-day week.
 *
 * Rules:
 * - Concept tasks: early in week (Mon–Tue) — learn before doing
 * - Practice tasks: mid-week (Wed–Thu) — apply knowledge
 * - Implementation tasks: end of week (Fri–Sat) — build deliverable
 * - Sunday: review and checkpoint day (no new tasks injected)
 * - If dailyHours < 1.5: compress to 5 days (Mon–Fri)
 * - If there are more tasks than days: stack multiple per day
 *
 * Returns array of { dayOffset, dayLabel, tasks[] }
 */
const distributeTasksAcrossDays = (tasks, dailyHours = 2) => {
  const compressed = dailyHours < 1.5 // Tight schedule → skip weekend

  // Assign preferred day range by type
  const conceptTasks  = tasks.filter((t) => t.type === 'concept')
  const practiceTasks = tasks.filter((t) => t.type === 'practice')
  const implTasks     = tasks.filter((t) => t.type === 'implementation')
  const otherTasks    = tasks.filter((t) => !['concept','practice','implementation'].includes(t.type))

  // Available day slots: Mon(0), Tue(1), Wed(2), Thu(3), Fri(4), [Sat(5)]
  const slots = compressed ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5]

  // Assign tasks to day offsets
  const dayBuckets = {} // dayOffset → tasks[]

  const assign = (taskList, preferredOffsets) => {
    if (taskList.length === 0) return
    taskList.forEach((task, i) => {
      const dayOff = preferredOffsets[i % preferredOffsets.length]
      if (!dayBuckets[dayOff]) dayBuckets[dayOff] = []
      dayBuckets[dayOff].push(task)
    })
  }

  // Concept → Mon/Tue
  assign(conceptTasks,  [0, 1])
  // Practice → Wed/Thu
  assign(practiceTasks, [2, 3])
  // Implementation → Fri/Sat
  assign(implTasks,     compressed ? [3, 4] : [4, 5])
  // Other → spread across week
  assign(otherTasks,    slots)

  // Build the output schedule
  const schedule = []
  const activeDays = [...new Set([...Object.keys(dayBuckets).map(Number)])].sort((a, b) => a - b)

  activeDays.forEach((dayOff) => {
    schedule.push({
      dayOffset: dayOff,
      dayLabel:  DAY_LABELS[dayOff],
      tasks:     dayBuckets[dayOff] || [],
    })
  })

  // Always include Sunday as review day (dayOffset 6) if not compressed
  if (!compressed) {
    schedule.push({
      dayOffset: 6,
      dayLabel:  'Sunday',
      tasks:     [], // Review day — no injected tasks
      isReviewDay: true,
    })
  }

  return schedule
}

/**
 * weekToTasks(plan, weekIndex, options)
 *
 * Converts one plan week into executable Task Manager tasks.
 *
 * @param {Object} plan       - Full plan object
 * @param {number} weekIndex  - Zero-based index into plan.weeks
 * @param {Object} options
 * @param {boolean} options.startNextWeek  - If true, start Monday of next week
 * @param {boolean} options.requireSequential - Future: enforce completion order
 *
 * @returns {Object} {
 *   tasks: Task[]    — ready to insert into state.tasks
 *   schedule: { dayOffset, dayLabel, taskIds[] }[]  — day mapping
 *   weekStartDate: string  — ISO date of Monday
 * }
 */
export const weekToTasks = (plan, weekIndex, options = {}) => {
  const week = plan.weeks[weekIndex]
  if (!week) throw new Error(`Week index ${weekIndex} not found in plan`)

  const { startNextWeek = false } = options
  const weekStartDate = getWeekStartDate(startNextWeek ? 1 : 0)

  const dailyHours = plan.dailyHours || 2

  // Map plan dailyTasks to enriched task objects
  const enrichedTasks = week.dailyTasks.map((pt) => ({
    _planTaskId:    pt.id,
    type:           pt.type || 'concept',
    title:          pt.text,
    category:       'Learning',
    priority:       TYPE_PRIORITY[pt.type] || 'Medium',
    xpReward:       TYPE_XP[pt.type] || 50,
    status:         'Pending',
    // Source linkage — so task manager can trace back to plan
    planId:         plan.id,
    planWeekIndex:  weekIndex,
    planWeekTitle:  week.title,
    notes:          `From plan: ${plan.title} · Week ${week.week}: ${week.title}`,
  }))

  // Distribute across days
  const schedule = distributeTasksAcrossDays(enrichedTasks, dailyHours)

  // Materialise final tasks with IDs and deadlines
  const tasks = []
  const scheduleWithIds = schedule.map((day) => {
    const deadline = addDays(weekStartDate, day.dayOffset)
    const dayTaskIds = day.tasks.map((et) => {
      const id = genId('t')
      tasks.push({
        id,
        title:         et.title,
        category:      et.category,
        priority:      et.priority,
        xpReward:      et.xpReward,
        status:        'Pending',
        deadline,
        notes:         et.notes,
        planId:        et.planId,
        planWeekIndex: et.planWeekIndex,
        planWeekTitle: et.planWeekTitle,
        taskType:      et.type,
        createdAt:     today(),
      })
      return id
    })
    return {
      dayOffset:   day.dayOffset,
      dayLabel:    day.dayLabel,
      deadline,
      taskIds:     dayTaskIds,
      isReviewDay: day.isReviewDay || false,
    }
  })

  return {
    tasks,
    schedule: scheduleWithIds,
    weekStartDate,
  }
}

/**
 * isWeekCompleted(plan, weekIndex, stateTasks)
 *
 * A week is considered complete when all its linked tasks
 * in the task manager have status === 'Done'.
 * Falls back to checking plan.weeks[weekIndex].dailyTasks[].done.
 */
export const isWeekCompleted = (plan, weekIndex, stateTasks) => {
  const week = plan.weeks[weekIndex]
  if (!week) return false

  // Try task manager first (more authoritative)
  const linkedTasks = stateTasks.filter(
    (t) => t.planId === plan.id && t.planWeekIndex === weekIndex
  )
  if (linkedTasks.length > 0) {
    return linkedTasks.every((t) => t.status === 'Done')
  }

  // Fallback: plan's own done flags
  return week.dailyTasks.every((t) => t.done)
}

/**
 * getWeekProgress(plan, weekIndex, stateTasks)
 *
 * Returns { done, total, pct } for a given week,
 * considering task manager state first.
 */
export const getWeekProgress = (plan, weekIndex, stateTasks) => {
  const week = plan.weeks[weekIndex]
  if (!week) return { done: 0, total: 0, pct: 0 }

  const linkedTasks = stateTasks.filter(
    (t) => t.planId === plan.id && t.planWeekIndex === weekIndex
  )

  if (linkedTasks.length > 0) {
    const done  = linkedTasks.filter((t) => t.status === 'Done').length
    const total = linkedTasks.length
    return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 }
  }

  // Fallback to plan's own flags
  const done  = week.dailyTasks.filter((t) => t.done).length
  const total = week.dailyTasks.length
  return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 }
}

/**
 * isWeekStarted(plan, weekIndex, stateTasks)
 * Returns true if any tasks for this week exist in the task manager.
 */
export const isWeekStarted = (plan, weekIndex, stateTasks) => {
  return stateTasks.some(
    (t) => t.planId === plan.id && t.planWeekIndex === weekIndex
  )
}

/**
 * getPlanOverallProgress(plan, stateTasks)
 * Returns { done, total, pct } across all weeks of a plan.
 */
export const getPlanOverallProgress = (plan, stateTasks) => {
  const linked = stateTasks.filter((t) => t.planId === plan.id)
  if (linked.length > 0) {
    const done  = linked.filter((t) => t.status === 'Done').length
    return { done, total: linked.length, pct: Math.round((done / linked.length) * 100) }
  }
  // Fallback
  const allTasks = plan.weeks.flatMap((w) => w.dailyTasks)
  const done     = allTasks.filter((t) => t.done).length
  return { done, total: allTasks.length, pct: allTasks.length > 0 ? Math.round((done / allTasks.length) * 100) : 0 }
}
