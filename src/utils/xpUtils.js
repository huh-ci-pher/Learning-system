import { LEVELS } from '../data/constants.js'

export const getCurrentLevel = (xp) =>
  [...LEVELS].reverse().find((l) => xp >= l.xpRequired) || LEVELS[0]

export const getNextLevel = (xp) =>
  LEVELS.find((l) => l.xpRequired > xp) || null

export const getLevelProgress = (xp) => {
  const cur  = getCurrentLevel(xp)
  const next = getNextLevel(xp)
  if (!next) return 100
  return Math.round(((xp - cur.xpRequired) / (next.xpRequired - cur.xpRequired)) * 100)
}

export const getXpToNext = (xp) => {
  const next = getNextLevel(xp)
  return next ? next.xpRequired - xp : 0
}

export const isUnlocked = (levelId, xp) => {
  const l = LEVELS.find((l) => l.id === levelId)
  return l ? xp >= l.xpRequired : false
}

export const totalTopicCount = () =>
  LEVELS.reduce((a, l) => a + l.topics.length, 0)

export const doneTopicCount = (completedTopics) =>
  Object.values(completedTopics || {}).reduce((a, arr) => a + (arr?.length || 0), 0)

export const levelPct = (levelId, completedTopics) => {
  const level = LEVELS.find((l) => l.id === levelId)
  if (!level) return 0
  const done = (completedTopics[levelId] || []).length
  return Math.round((done / level.topics.length) * 100)
}
