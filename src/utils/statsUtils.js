import { today, daysAgo } from './dateUtils.js'

export const weeklyHours = (log) => {
  const cutoff = daysAgo(6)
  return log.filter((d) => d.date >= cutoff).reduce((a, d) => a + d.hours, 0)
}

export const monthlyHours = (log) => {
  const cutoff = daysAgo(29)
  return log.filter((d) => d.date >= cutoff).reduce((a, d) => a + d.hours, 0)
}

export const avgMetric = (logs, key) => {
  if (!logs?.length) return 0
  const sum = logs.reduce((a, l) => a + (l[key] || 0), 0)
  return parseFloat((sum / logs.length).toFixed(1))
}

export const productivityScore = (tasks, streak, studyLog) => {
  const done  = tasks.filter((t) => t.status === 'Done').length
  const total = tasks.length
  const completion = total > 0 ? done / total : 0
  const hours = weeklyHours(studyLog)
  const hoursScore  = Math.min(hours / 35, 1)
  const streakScore = Math.min(streak / 30, 1)
  return Math.min(Math.round((completion * 0.45 + hoursScore * 0.30 + streakScore * 0.25) * 100), 100)
}

export const hoursForDays = (log, days) =>
  Array.from({ length: days }, (_, i) => {
    const d = daysAgo(days - 1 - i)
    const entry = log.find((l) => l.date === d)
    return { date: d, hours: entry?.hours || 0 }
  })
