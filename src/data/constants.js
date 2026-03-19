// ─── Learning Levels ──────────────────────────────────────────
export const LEVELS = [
  {
    id: 1,
    name: 'Core Java',
    description: 'Language fundamentals and object-oriented principles',
    color: '#5558e8',
    colorMuted: 'var(--accent-50)',
    topics: ['OOP Principles', 'Data Types & Variables', 'Control Flow', 'Arrays', 'Strings', 'Exception Handling', 'Collections Framework'],
    xpRequired: 0,
    xpPerTopic: 50,
  },
  {
    id: 2,
    name: 'Intermediate Java',
    description: 'Advanced language features and performance concepts',
    color: '#16a34a',
    colorMuted: 'var(--green-50)',
    topics: ['Generics', 'Stream API', 'Multithreading', 'Functional Interfaces', 'Lambda Expressions', 'Time Complexity'],
    xpRequired: 500,
    xpPerTopic: 70,
  },
  {
    id: 3,
    name: 'SQL & Databases',
    description: 'Relational databases, querying and schema design',
    color: '#d97706',
    colorMuted: 'var(--amber-50)',
    topics: ['CRUD Operations', 'Joins & Subqueries', 'Aggregation', 'Indexing', 'Transactions', 'Schema Design'],
    xpRequired: 1200,
    xpPerTopic: 60,
  },
  {
    id: 4,
    name: 'Spring Boot',
    description: 'Production-grade backend APIs with Spring ecosystem',
    color: '#2563eb',
    colorMuted: 'var(--blue-50)',
    topics: ['Dependency Injection', 'REST Controllers', 'Service Layer', 'Repository Pattern', 'Request Validation', 'Error Handling', 'Project Structure'],
    xpRequired: 1800,
    xpPerTopic: 90,
  },
  {
    id: 5,
    name: 'Security & Scale',
    description: 'Authentication, authorization and distributed systems',
    color: '#0891b2',
    colorMuted: '#f0f9ff',
    topics: ['JWT Authentication', 'Spring Security', 'Role-Based Access Control', 'API Design Best Practices', 'Caching Strategies', 'System Design Foundations'],
    xpRequired: 2700,
    xpPerTopic: 110,
  },
  {
    id: 6,
    name: 'Production Project',
    description: 'Ship a full-stack backend project ready for portfolios',
    color: '#7c3aed',
    colorMuted: '#f5f3ff',
    topics: ['Architecture Design', 'Clean Code Principles', 'GitHub & Documentation', 'Deployment', 'Monitoring Basics', 'Code Review'],
    xpRequired: 3700,
    xpPerTopic: 150,
  },
]

// ─── Task System ──────────────────────────────────────────────
export const TASK_CATEGORIES = ['Learning', 'Project', 'Career', 'Health', 'Other']
export const TASK_PRIORITIES  = ['High', 'Medium', 'Low']
export const TASK_STATUSES    = ['Pending', 'In Progress', 'Done']

export const CATEGORY_META = {
  Learning: { color: '#5558e8', bg: 'var(--accent-50)', label: 'Learning' },
  Project:  { color: '#16a34a', bg: 'var(--green-50)',  label: 'Project'  },
  Career:   { color: '#2563eb', bg: 'var(--blue-50)',   label: 'Career'   },
  Health:   { color: '#d97706', bg: 'var(--amber-50)',  label: 'Health'   },
  Other:    { color: '#6b7280', bg: 'var(--surface-2)', label: 'Other'    },
}

export const PRIORITY_META = {
  High:   { color: '#dc2626', bg: 'var(--red-50)',   dot: '#dc2626' },
  Medium: { color: '#d97706', bg: 'var(--amber-50)', dot: '#d97706' },
  Low:    { color: '#16a34a', bg: 'var(--green-50)', dot: '#16a34a' },
}

export const STATUS_META = {
  Pending:      { color: '#d97706', bg: 'var(--amber-50)' },
  'In Progress':{ color: '#2563eb', bg: 'var(--blue-50)'  },
  Done:         { color: '#16a34a', bg: 'var(--green-50)' },
}

// ─── Job System ───────────────────────────────────────────────
export const JOB_STATUSES = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected']

export const JOB_STATUS_META = {
  Applied:   { color: '#5558e8', bg: 'var(--accent-50)' },
  Screening: { color: '#0891b2', bg: '#f0f9ff'          },
  Interview: { color: '#2563eb', bg: 'var(--blue-50)'   },
  Offer:     { color: '#16a34a', bg: 'var(--green-50)'  },
  Rejected:  { color: '#dc2626', bg: 'var(--red-50)'    },
}

// ─── Navigation ───────────────────────────────────────────────
export const NAV_ITEMS = [
  { id: 'today',     label: 'Today',     },
  { id: 'overview',  label: 'Overview',  },
  { id: 'planner',   label: 'Planner',   },
  { id: 'tasks',     label: 'Tasks',     },
  { id: 'learning',  label: 'Learning',  },
  { id: 'jobs',      label: 'Career',    },
  { id: 'health',    label: 'Health',    },
  { id: 'progress',  label: 'Progress',  },
]

// ─── Planner ──────────────────────────────────────────────────
export const PLAN_GOALS = [
  'Job Preparation',
  'Internship Search',
  'Skill Mastery',
  'Project Development',
  'Interview Preparation',
  'Open Source Contribution',
]

export const PLAN_DURATION_UNITS = ['Days', 'Weeks', 'Months', 'Years']
export const PLAN_LEVELS = ['Beginner', 'Intermediate', 'Advanced']
