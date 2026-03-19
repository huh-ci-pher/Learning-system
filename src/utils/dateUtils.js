export const today = () => new Date().toISOString().split('T')[0]

export const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

export const formatDate = (s) => {
  if (!s) return '—'
  const d = new Date(s + 'T00:00:00')
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatDateShort = (s) => {
  if (!s) return '—'
  const d = new Date(s + 'T00:00:00')
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

export const isOverdue = (s) => !!s && s < today()

export const shortWeekDay = (s) => {
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
  return days[new Date(s + 'T00:00:00').getDay()]
}

export const getLast7Days = () =>
  Array.from({ length: 7 }, (_, i) => daysAgo(6 - i))

export const getLast30Days = () =>
  Array.from({ length: 30 }, (_, i) => daysAgo(29 - i))

export const sleepDuration = (sleep, wake) => {
  try {
    const [sh, sm] = sleep.split(':').map(Number)
    const [wh, wm] = wake.split(':').map(Number)
    let s = sh * 60 + sm
    let w = wh * 60 + wm
    if (w <= s) w += 1440
    const diff = w - s
    return `${Math.floor(diff / 60)}h ${diff % 60}m`
  } catch { return '—' }
}
