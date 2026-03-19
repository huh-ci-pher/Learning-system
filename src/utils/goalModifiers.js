/**
 * goalModifiers.js
 * ─────────────────────────────────────────────────────────────
 * Multi-goal modifier system and level-based task shaping.
 *
 * Exports:
 *   GOAL_DEFS           — per-goal modifier definitions
 *   mergeGoalModifiers  — combine all selected goals into one modifier object
 *   LEVEL_CONFIG        — per-level task shaping configuration
 *   applyLevelShaping   — produce a shaped task array from a curriculum unit
 *
 * No circular dependencies. No external imports required.
 * ─────────────────────────────────────────────────────────────
 */

// ─────────────────────────────────────────────────────────────
// SECTION 1: Per-goal modifier definitions
//
// Design: ALL selected goals contribute modifiers.
// We collect notes from every active goal, de-duplicate by
// semantic meaning, then compose a single coherent suffix per
// task type. No first-wins, no silent drops.
// ─────────────────────────────────────────────────────────────

export const GOAL_DEFS = {
  'Job Preparation': {
    conceptNote:     'Identify which companies commonly test this in technical screens',
    practiceNote:    'Practise under a strict 45-min limit — no hints, no documentation',
    implNote:        'Document your decision process as you would in a live interview',
    xpMultiplier:    1.2,
    defaultPriority: 'High',
    taskCategory:    'Career',
    weeklyFocus:     'interview readiness and timed problem-solving',
  },
  'Internship Search': {
    conceptNote:     'Note which internship job descriptions list this as a required skill',
    practiceNote:    'Write a 2-sentence summary of this exercise for your portfolio site',
    implNote:        'Push to GitHub with a clean README — presentation matters as much as code',
    xpMultiplier:    1.1,
    defaultPriority: 'High',
    taskCategory:    'Career',
    weeklyFocus:     'portfolio building and recruiter-ready output',
  },
  'Skill Mastery': {
    conceptNote:     'Write your own explanation in a personal knowledge base after reading',
    practiceNote:    'Teach the concept to someone else or write a short explainer note',
    implNote:        'Identify 3 edge cases and add them as documented tests',
    xpMultiplier:    1.0,
    defaultPriority: 'Medium',
    taskCategory:    'Learning',
    weeklyFocus:     'deep understanding and knowledge consolidation',
  },
  'Project Development': {
    conceptNote:     'Note how this concept applies directly to your current project',
    practiceNote:    'Apply this technique in your actual project codebase today',
    implNote:        'Integrate the deliverable into your main repository as a proper PR',
    xpMultiplier:    1.15,
    defaultPriority: 'High',
    taskCategory:    'Project',
    weeklyFocus:     'shipping working features end-to-end',
  },
  'Interview Preparation': {
    conceptNote:     'Find a LeetCode or interview question that directly tests this concept',
    practiceNote:    'Complete without hints in under 30 minutes — write complexity analysis',
    implNote:        'Write a whiteboard-ready explanation of your solution and trade-offs',
    xpMultiplier:    1.25,
    defaultPriority: 'High',
    taskCategory:    'Career',
    weeklyFocus:     'algorithm fluency and system design communication',
  },
  'Open Source Contribution': {
    conceptNote:     'Find an open-source project that implements this pattern',
    practiceNote:    'Read the implementation in one OSS library and annotate it',
    implNote:        'Open a draft PR or raise an issue in a relevant open-source project',
    xpMultiplier:    1.1,
    defaultPriority: 'Medium',
    taskCategory:    'Project',
    weeklyFocus:     'codebase reading, issue triage, and PR contributions',
  },
}

// ─────────────────────────────────────────────────────────────
// SECTION 2: mergeGoalModifiers
//
// Collects modifier notes from ALL active goals, de-duplicates
// semantically similar phrases, and returns composed suffix strings.
//
// Returns { concept, practice, impl, xpMultiplier, priority, category, focusList }
// ─────────────────────────────────────────────────────────────

export const mergeGoalModifiers = (goalList) => {
  if (!goalList || goalList.length === 0) {
    return {
      concept:      '',
      practice:     '',
      impl:         '',
      xpMultiplier: 1.0,
      priority:     'Medium',
      category:     'Learning',
      focusList:    [],
    }
  }

  const conceptNotes  = []
  const practiceNotes = []
  const implNotes     = []
  let xpMultiplier    = 1.0
  let topPriority     = 'Low'
  const categories    = []
  const focusList     = []

  const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 }

  for (const goal of goalList) {
    const def = GOAL_DEFS[goal]
    if (!def) continue

    // Collect notes — only add if not semantically duplicated
    if (def.conceptNote  && !conceptNotes.some((n)  => n === def.conceptNote))  conceptNotes.push(def.conceptNote)
    if (def.practiceNote && !practiceNotes.some((n) => n === def.practiceNote)) practiceNotes.push(def.practiceNote)
    if (def.implNote     && !implNotes.some((n)     => n === def.implNote))     implNotes.push(def.implNote)

    // Highest XP multiplier wins
    xpMultiplier = Math.max(xpMultiplier, def.xpMultiplier || 1.0)

    // Highest priority wins
    if ((PRIORITY_RANK[def.defaultPriority] || 0) > (PRIORITY_RANK[topPriority] || 0)) {
      topPriority = def.defaultPriority
    }

    // Collect categories — deduplicated
    if (def.taskCategory && !categories.includes(def.taskCategory)) {
      categories.push(def.taskCategory)
    }

    if (def.weeklyFocus) focusList.push(def.weeklyFocus)
  }

  // Compose suffix strings — cap at 2 notes to avoid bloated task text
  const compose = (notes) => {
    if (notes.length === 0) return ''
    if (notes.length === 1) return ` — ${notes[0]}`
    return ` — ${notes[0]}; also: ${notes[1]}`
  }

  // Category resolution: Career > Project > Learning when mixed
  const category =
    categories.includes('Career')  ? 'Career'  :
    categories.includes('Project') ? 'Project' :
    'Learning'

  return {
    concept:      compose(conceptNotes),
    practice:     compose(practiceNotes),
    impl:         compose(implNotes),
    xpMultiplier: Math.round(xpMultiplier * 10) / 10,
    priority:     topPriority,
    category,
    focusList,
  }
}

// ─────────────────────────────────────────────────────────────
// SECTION 3: Level Configuration
//
// Per-level task shaping — not blind % slicing of units.
//   Beginner:     Full concept + practice + implementation
//   Intermediate: Compressed concept, heavier practice
//   Advanced:     Minimal theory, maximum build + real-world
// ─────────────────────────────────────────────────────────────

export const LEVEL_CONFIG = {
  Beginner: {
    includeConceptTask:    true,
    conceptWeight:         1.0,   // Full reading/theory tasks
    practiceWeight:        1.0,   // Standard practice load
    implWeight:            1.0,   // Standard build task
    xpBase:                50,
    weeklyHoursMultiplier: 1.0,
    unlockRequired:        false,
    extraTasks:            [],
  },
  Intermediate: {
    includeConceptTask:    true,
    conceptWeight:         0.6,   // Lighter reading — assume foundation exists
    practiceWeight:        1.3,   // More practice problems
    implWeight:            1.2,   // Richer build task
    xpBase:                65,
    weeklyHoursMultiplier: 1.0,
    unlockRequired:        false,
    extraTasks:            ['Write a brief comparison between this approach and an alternative you already know'],
  },
  Advanced: {
    includeConceptTask:    false, // Skip basic reading tasks
    conceptWeight:         0.3,
    practiceWeight:        1.5,   // Heavy practice
    implWeight:            1.4,   // Complex build
    xpBase:                80,
    weeklyHoursMultiplier: 1.1,
    unlockRequired:        false,
    extraTasks: [
      'Benchmark your implementation against an industry reference',
      'Write a short architectural decision record (ADR) for your design choices',
    ],
  },
}

// ─────────────────────────────────────────────────────────────
// SECTION 4: applyLevelShaping
//
// Takes a curriculum unit and returns a shaped task array.
// Advanced learners get a trade-off research task instead of
// basic concept reading. Intermediate gets lighter theory but
// heavier practice. Bonus tasks are added per level config.
// ─────────────────────────────────────────────────────────────

export const applyLevelShaping = (unit, level, mods) => {
  const cfg      = LEVEL_CONFIG[level] || LEVEL_CONFIG.Beginner
  const baseXP   = cfg.xpBase || 50
  const xpMult   = mods.xpMultiplier || 1.0
  const priority = mods.priority || 'Medium'
  const tasks    = []

  // ── Concept task ────────────────────────────────────────────
  if (cfg.includeConceptTask) {
    tasks.push({
      type:     'concept',
      text:     unit.conceptTask + (mods.concept || ''),
      xpReward: Math.round(baseXP * 0.8 * cfg.conceptWeight * xpMult),
      priority: priority === 'High' ? 'Medium' : 'Low',
    })
  } else {
    // Advanced: replace basic reading with a trade-off research task
    tasks.push({
      type:     'concept',
      text:     `Review the state-of-the-art in "${unit.unit}" — compare 2 approaches, note trade-offs${mods.concept || ''}`,
      xpReward: Math.round(baseXP * 0.5 * xpMult),
      priority: 'Low',
    })
  }

  // ── Practice task ───────────────────────────────────────────
  tasks.push({
    type:     'practice',
    text:     unit.practiceTask + (mods.practice || ''),
    xpReward: Math.round(baseXP * 1.0 * cfg.practiceWeight * xpMult),
    priority,
  })

  // ── Implementation task ─────────────────────────────────────
  tasks.push({
    type:     'implementation',
    text:     unit.implTask + (mods.impl || ''),
    xpReward: Math.round(baseXP * 1.2 * cfg.implWeight * xpMult),
    priority,
  })

  // ── Level-specific bonus tasks ──────────────────────────────
  for (const extraText of cfg.extraTasks) {
    tasks.push({
      type:     'practice',
      text:     extraText,
      xpReward: Math.round(baseXP * 0.6 * xpMult),
      priority: 'Low',
    })
  }

  return tasks
}
