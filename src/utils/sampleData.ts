import { Task, ShortTermGoal, LongTermGoal, StreakInfo, DailyReflection } from '../types';

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Review System Architecture & Database Schema',
    description: 'Finalize PostgreSQL data model for scalable user goal tracking and multi-tenant authentication.',
    category: 'Work',
    priority: 'critical',
    dueTime: '10:30 AM',
    completed: true,
    completedAt: '2026-07-26T10:15:00Z',
    estimatedMinutes: 45,
    subtasks: [
      { id: 'sub-1', title: 'Verify ER diagram relationships', completed: true },
      { id: 'sub-2', title: 'Check index optimizations on task_id', completed: true }
    ],
    recurring: 'workdays',
    reminder: true,
    order: 1
  },
  {
    id: 'task-2',
    title: 'Design Dark & Light Theme Token Palette',
    description: 'Apply glassmorphism gradients and crisp borders using Tailwind CSS v3.',
    category: 'Design',
    priority: 'high',
    dueTime: '02:00 PM',
    completed: true,
    completedAt: '2026-07-26T11:40:00Z',
    estimatedMinutes: 60,
    subtasks: [
      { id: 'sub-3', title: 'Test contrast ratios with WebAIM tool', completed: true },
      { id: 'sub-4', title: 'Add subtle glow shadows for active badges', completed: true }
    ],
    recurring: 'none',
    reminder: false,
    order: 2
  },
  {
    id: 'task-3',
    title: 'Complete 30-Minute High Intensity Workout',
    description: 'Cardio + Core stability routine. Track heart rate and active calories burnt.',
    category: 'Fitness',
    priority: 'medium',
    dueTime: '05:30 PM',
    completed: false,
    estimatedMinutes: 30,
    subtasks: [
      { id: 'sub-5', title: '15 min treadmill interval sprint', completed: false },
      { id: 'sub-6', title: 'Core plank circuit', completed: false }
    ],
    recurring: 'daily',
    reminder: true,
    order: 3
  },
  {
    id: 'task-4',
    title: 'Read 2 Chapters of "Atomic Habits"',
    description: 'Take notes in scratchpad on identity-based habits and habit stacking techniques.',
    category: 'Learning',
    priority: 'medium',
    dueTime: '08:00 PM',
    completed: false,
    estimatedMinutes: 40,
    recurring: 'daily',
    reminder: false,
    order: 4
  },
  {
    id: 'task-5',
    title: 'Financial Review & Monthly Budget Allocation',
    description: 'Categorize recent investment returns and update savings emergency buffer goal.',
    category: 'Finance',
    priority: 'low',
    dueTime: '09:15 PM',
    completed: false,
    estimatedMinutes: 25,
    recurring: 'none',
    reminder: true,
    order: 5
  }
];

export const INITIAL_SHORT_GOALS: ShortTermGoal[] = [
  {
    id: 'sg-1',
    title: 'Launch Full-Stack MVP Dashboard',
    description: 'Ship version 1.0 of the daily productivity tool with tasks, goal boards, and analytics gauge.',
    category: 'Work',
    deadline: '2026-08-15',
    status: 'In Progress',
    archived: false,
    createdAt: '2026-07-01',
    milestones: [
      { id: 'sm-1', title: 'Implement dynamic success score algorithm', completed: true },
      { id: 'sm-2', title: 'Build interactive Recharts analytics module', completed: true },
      { id: 'sm-3', title: 'Add Pomodoro Focus Mode with ambient audio', completed: false },
      { id: 'sm-4', title: 'Perform cross-browser testing & accessibility audit', completed: false }
    ]
  },
  {
    id: 'sg-2',
    title: 'Master React 19 & Next.js App Router Patterns',
    description: 'Deep dive into Server Actions, Streaming SSR, and optimized client state sync.',
    category: 'Learning',
    deadline: '2026-08-30',
    status: 'On Track',
    archived: false,
    createdAt: '2026-07-10',
    milestones: [
      { id: 'sm-5', title: 'Build 3 micro-apps using React Server Components', completed: true },
      { id: 'sm-6', title: 'Implement optimist UI updates pattern', completed: true },
      { id: 'sm-7', title: 'Deploy prototype to Vercel edge runtime', completed: false }
    ]
  },
  {
    id: 'sg-3',
    title: 'Run 10km Endurance Challenge',
    description: 'Build cardiovascular stamina and achieve under 50-minute 10k pace.',
    category: 'Fitness',
    deadline: '2026-09-10',
    status: 'In Progress',
    archived: false,
    createdAt: '2026-07-12',
    milestones: [
      { id: 'sm-8', title: 'Complete 5km run under 25 minutes', completed: true },
      { id: 'sm-9', title: 'Increase weekly mileage to 25km', completed: false },
      { id: 'sm-10', title: 'Taper week & race day prep', completed: false }
    ]
  }
];

export const INITIAL_LONG_GOALS: LongTermGoal[] = [
  {
    id: 'lg-1',
    vision: 'Build a Suite of AI-Assisted Developer Productivity Tools',
    motivationQuote: 'The best way to predict the future is to invent it. Focus on high leverage work every day.',
    category: 'Work',
    targetDate: '2027-06-30',
    archived: false,
    createdAt: '2026-01-01',
    milestones: [
      { id: 'lm-1', title: 'Ship daily habit & goal tracker MVP', targetDate: '2026-08-30', completed: true },
      { id: 'lm-2', title: 'Gain 10,000 active daily productivity users', targetDate: '2026-12-31', completed: false },
      { id: 'lm-3', title: 'Integrate native AI assistant for automated scheduling', targetDate: '2027-03-31', completed: false }
    ]
  },
  {
    id: 'lg-2',
    vision: 'Achieve Financial Independence & Seed Angel Portfolio',
    motivationQuote: 'Financial freedom is freedom from fear. Invest in skills, assets, and healthy relationships.',
    category: 'Finance',
    targetDate: '2028-12-31',
    archived: false,
    createdAt: '2026-01-01',
    milestones: [
      { id: 'lm-4', title: 'Reach primary emergency fund & index portfolio target', targetDate: '2026-12-31', completed: true },
      { id: 'lm-5', title: 'Diversify into real estate & dividend growth assets', targetDate: '2027-12-31', completed: false }
    ]
  }
];

export const INITIAL_STREAK: StreakInfo = {
  currentStreak: 12,
  longestStreak: 24,
  lastActiveDate: '2026-07-26',
  activeDaysCount: 89,
  history: {
    '2026-07-20': 100,
    '2026-07-21': 85,
    '2026-07-22': 90,
    '2026-07-23': 100,
    '2026-07-24': 75,
    '2026-07-25': 95,
    '2026-07-26': 87
  }
};

export const INITIAL_REFLECTION: DailyReflection = {
  date: '2026-07-26',
  productivityHours: 6.5,
  reflectionNotes: 'Great focus session this morning! Completing the architectural review early gave me momentum for the rest of the day.',
  mood: 'great',
  topCategory: 'Work'
};

export const INITIAL_QUICK_NOTES = `# Quick Notes & Scratchpad

- 💡 **Key Takeaway**: Small daily wins compound exponentially over weeks.
- 📌 **Idea**: Add keyboard shortcuts (\`Cmd+K\`) for task creation and goal filtering.
- 🎯 **Priority Focus**: Finish the high-impact critical tasks before 2 PM.
`;
