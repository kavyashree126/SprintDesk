import type { Priority, ColumnId, Assignee, Tag, Task } from '../types';

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}

const AVATAR_COLORS = [
  '#e63946', '#457b9d', '#2a9d8f', '#e9c46a', '#f4a261',
  '#264653', '#6d6875', '#b5838d', '#0077b6', '#52b788',
  '#7b2d8b', '#f77f00', '#4361ee', '#3a0ca3', '#560bad',
];

let colorIndex = 0;
export function nextColor(): string {
  const c = AVATAR_COLORS[colorIndex % AVATAR_COLORS.length];
  colorIndex++;
  return c;
}

const TAG_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
];
let tagColorIndex = 0;
export function nextTagColor(): string {
  const c = TAG_COLORS[tagColorIndex % TAG_COLORS.length];
  tagColorIndex++;
  return c;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false;
  const due = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export const PRIORITY_COLORS: Record<Priority, { bg: string; text: string; border: string }> = {
  high: { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5' },
  medium: { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' },
  low: { bg: '#dcfce7', text: '#166534', border: '#86efac' },
};

export const DEFAULT_ASSIGNEES: Assignee[] = [
  { id: 'a1', name: 'Alex Rivera', color: '#e63946' },
  { id: 'a2', name: 'Morgan Chen', color: '#457b9d' },
  { id: 'a3', name: 'Sam Patel', color: '#2a9d8f' },
];

export const DEFAULT_TAGS: Tag[] = [
  { id: 't1', name: 'Bug', color: '#ef4444' },
  { id: 't2', name: 'Feature', color: '#3b82f6' },
  { id: 't3', name: 'Design', color: '#8b5cf6' },
  { id: 't4', name: 'Docs', color: '#10b981' },
];

const SAMPLE_TITLES = [
  'Implement user authentication flow',
  'Fix navigation bar overflow on mobile',
  'Write unit tests for payment module',
  'Redesign onboarding screens',
  'Update API documentation',
  'Optimize database query performance',
  'Add dark mode support',
  'Fix broken image links in gallery',
  'Review pull requests backlog',
  'Set up CI/CD pipeline',
  'Migrate legacy components to TypeScript',
  'Improve error handling in forms',
  'Add export to CSV feature',
  'Create accessibility audit report',
  'Refactor state management',
];

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const COLUMN_IDS: ColumnId[] = ['backlog', 'inprogress', 'done'];

export function generateSeedTasks(assignees: Assignee[], tags: Tag[]): Task[] {
  const tasks: Task[] = [];
  const today = new Date();

  const seedData = [
    { title: 'Implement user authentication', col: 'inprogress', pri: 'high', daysOffset: 2, aIdx: 0, tIdx: 1 },
    { title: 'Fix nav overflow on mobile', col: 'backlog', pri: 'medium', daysOffset: 7, aIdx: 1, tIdx: 0 },
    { title: 'Write tests for payment module', col: 'backlog', pri: 'high', daysOffset: -1, aIdx: 2, tIdx: 0 },
    { title: 'Redesign onboarding screens', col: 'backlog', pri: 'low', daysOffset: 14, aIdx: 1, tIdx: 2 },
    { title: 'Update API documentation', col: 'done', pri: 'low', daysOffset: -3, aIdx: 0, tIdx: 3 },
    { title: 'Optimize database queries', col: 'inprogress', pri: 'high', daysOffset: 1, aIdx: 2, tIdx: 1 },
    { title: 'Add dark mode support', col: 'backlog', pri: 'medium', daysOffset: 10, aIdx: 0, tIdx: 2 },
    { title: 'Set up CI/CD pipeline', col: 'done', pri: 'medium', daysOffset: -5, aIdx: 1, tIdx: 1 },
    { title: 'Accessibility audit report', col: 'inprogress', pri: 'low', daysOffset: 5, aIdx: 2, tIdx: 3 },
    { title: 'Refactor state management', col: 'backlog', pri: 'medium', daysOffset: 20, aIdx: 0, tIdx: 1 },
  ] as const;

  seedData.forEach((s, i) => {
    const due = new Date(today);
    due.setDate(due.getDate() + s.daysOffset);
    tasks.push({
      id: `seed-${i}`,
      title: s.title,
      description: '',
      priority: s.pri as Priority,
      dueDate: due.toISOString().split('T')[0],
      assigneeId: assignees[s.aIdx]?.id ?? null,
      tagId: tags[s.tIdx]?.id ?? null,
      columnId: s.col as ColumnId,
      createdAt: new Date().toISOString(),
    });
  });

  return tasks;
}

export function generateRandomTasks(count: number, assignees: Assignee[], tags: Tag[]): Task[] {
  const tasks: Task[] = [];
  const today = new Date();

  for (let i = 0; i < count; i++) {
    const colId = COLUMN_IDS[Math.floor(Math.random() * 3)];
    const pri = PRIORITIES[Math.floor(Math.random() * 3)];
    const titleBase = SAMPLE_TITLES[Math.floor(Math.random() * SAMPLE_TITLES.length)];
    const daysOffset = Math.floor(Math.random() * 30) - 10;
    const due = new Date(today);
    due.setDate(due.getDate() + daysOffset);

    tasks.push({
      id: generateId(),
      title: `${titleBase} #${i + 1}`,
      description: '',
      priority: pri,
      dueDate: Math.random() > 0.2 ? due.toISOString().split('T')[0] : null,
      assigneeId: assignees.length > 0 ? assignees[Math.floor(Math.random() * assignees.length)].id : null,
      tagId: tags.length > 0 ? tags[Math.floor(Math.random() * tags.length)].id : null,
      columnId: colId,
      createdAt: new Date().toISOString(),
    });
  }

  return tasks;
}

export function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
