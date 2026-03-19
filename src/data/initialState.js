import { today, daysAgo } from '../utils/dateUtils.js'
import { buildDefaultPlan } from '../utils/plannerUtils.js'

export const getInitialState = () => {
  const defaultPlan = { ...buildDefaultPlan(), isDefault: true }

  return {
    // ── Identity ─────────────────────────────────────────────
    settings: {
      theme: 'light',
      name: 'Developer',
    },

    // ── XP & Progression ─────────────────────────────────────
    xp: 850,
    streak: 12,
    lastActiveDate: today(),

    completedTopics: {
      1: ['OOP Principles', 'Data Types & Variables', 'Control Flow', 'Arrays', 'Strings'],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
    },

    // ── Tasks ─────────────────────────────────────────────────
    tasks: [
      {
        id: 't1',
        title: 'Complete Java Stream API chapter',
        category: 'Learning',
        priority: 'High',
        status: 'Pending',
        deadline: daysAgo(-5),
        xpReward: 80,
        notes: '',
        createdAt: daysAgo(2),
      },
      {
        id: 't2',
        title: 'Build REST API with Spring Boot',
        category: 'Project',
        priority: 'High',
        status: 'In Progress',
        deadline: daysAgo(-10),
        xpReward: 120,
        notes: 'Use H2 for development, migrate to PostgreSQL later',
        createdAt: daysAgo(3),
      },
      {
        id: 't3',
        title: 'Apply to five backend engineering roles',
        category: 'Career',
        priority: 'Medium',
        status: 'Pending',
        deadline: daysAgo(-3),
        xpReward: 60,
        notes: '',
        createdAt: daysAgo(1),
      },
      {
        id: 't4',
        title: 'Daily 30-minute walk',
        category: 'Health',
        priority: 'Low',
        status: 'Done',
        deadline: today(),
        xpReward: 20,
        notes: '',
        createdAt: today(),
      },
      {
        id: 't5',
        title: 'Solve LeetCode medium problems — arrays & hashmaps',
        category: 'Learning',
        priority: 'Medium',
        status: 'Pending',
        deadline: daysAgo(-7),
        xpReward: 90,
        notes: 'Target: 5 problems, focus on optimal solutions',
        createdAt: daysAgo(1),
      },
    ],

    // ── Jobs ──────────────────────────────────────────────────
    jobs: [
      { id: 'j1', company: 'Flipkart',  role: 'Java Backend Intern',   dateApplied: daysAgo(8),  status: 'Interview', notes: 'Technical round 2 pending' },
      { id: 'j2', company: 'Zomato',    role: 'Backend Developer',      dateApplied: daysAgo(6),  status: 'Applied',   notes: '' },
      { id: 'j3', company: 'PayU',      role: 'Java Developer',         dateApplied: daysAgo(10), status: 'Rejected',  notes: 'Improve Spring Security knowledge' },
      { id: 'j4', company: 'Razorpay',  role: 'SDE-1 Backend',          dateApplied: daysAgo(3),  status: 'Screening', notes: 'Follow up after one week' },
      { id: 'j5', company: 'Groww',     role: 'Backend Engineer',       dateApplied: daysAgo(1),  status: 'Applied',   notes: '' },
    ],

    // ── Health Logs ───────────────────────────────────────────
    healthLogs: [
      { id: 'h1', date: today(),    sleepTime: '23:30', wakeTime: '07:00', sleepQuality: 7, walkMinutes: 30, exercised: true,  waterLitres: 2.5, sunlight: true,  energyLevel: 7, moodLevel: 8 },
      { id: 'h2', date: daysAgo(1), sleepTime: '00:00', wakeTime: '07:30', sleepQuality: 6, walkMinutes: 20, exercised: false, waterLitres: 2.0, sunlight: true,  energyLevel: 6, moodLevel: 7 },
      { id: 'h3', date: daysAgo(2), sleepTime: '23:00', wakeTime: '06:30', sleepQuality: 8, walkMinutes: 45, exercised: true,  waterLitres: 3.0, sunlight: true,  energyLevel: 9, moodLevel: 9 },
      { id: 'h4', date: daysAgo(3), sleepTime: '23:45', wakeTime: '07:15', sleepQuality: 6, walkMinutes: 15, exercised: false, waterLitres: 1.8, sunlight: false, energyLevel: 5, moodLevel: 6 },
      { id: 'h5', date: daysAgo(4), sleepTime: '22:30', wakeTime: '06:00', sleepQuality: 9, walkMinutes: 40, exercised: true,  waterLitres: 2.8, sunlight: true,  energyLevel: 9, moodLevel: 9 },
    ],

    // ── Mental Logs ───────────────────────────────────────────
    mentalLogs: [
      {
        id: 'm1',
        date: today(),
        reflection: 'Stayed focused throughout the day. Completed two topics and reviewed previous notes.',
        stressLevel: 4,
        overthinkingNote: 'Some concern about placement timelines',
        goalClarity: 7,
        gratitude: 'Good health, structured learning environment, and supportive family.',
      },
    ],

    // ── Study Hours ───────────────────────────────────────────
    studyHoursLog: [
      { date: daysAgo(6), hours: 3   },
      { date: daysAgo(5), hours: 4   },
      { date: daysAgo(4), hours: 2   },
      { date: daysAgo(3), hours: 5   },
      { date: daysAgo(2), hours: 3.5 },
      { date: daysAgo(1), hours: 4   },
      { date: today(),    hours: 2.5 },
    ],

    // ── Planners ──────────────────────────────────────────────
    // The default plan is stored here like any other plan — fully editable
    plans: [defaultPlan],
    activePlanId: defaultPlan.id,
  }
}
