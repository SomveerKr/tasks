import { Task, TaskList, SortOrder, SmartList } from '../types/task.types';
import { format, isToday, isTomorrow, addDays, parseISO } from 'date-fns';

// ── ID generator ─────────────────────────────────────────────
let counter = 0;
export function nanoid(): string {
  return Date.now().toString(36) + (++counter).toString(36) + Math.random().toString(36).slice(2, 5);
}

// ── Date utilities ────────────────────────────────────────────
export function todayStr(): string {
  return format(new Date(), 'yyyy-MM-dd');
}
export function tomorrowStr(): string {
  return format(addDays(new Date(), 1), 'yyyy-MM-dd');
}
export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '';
  const d = parseISO(dateStr);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  return format(d, 'MMM d');
}
export function isOverdue(dateStr: string | null): boolean {
  if (!dateStr) return false;
  return dateStr < todayStr();
}
export function isTodayStr(dateStr: string | null): boolean {
  return dateStr === todayStr();
}

// ── Task filtering ────────────────────────────────────────────
export function filterTasks(
  tasks: Task[],
  view: string,
  searchQuery: string,
  currentTag: string | null
): Task[] {
  let filtered = tasks;

  // Tag filter
  if (currentTag) {
    filtered = filtered.filter((t) => t.tags.includes(currentTag));
  }

  // View filter
  if (!currentTag) {
    const today = todayStr();
    const tomorrow = tomorrowStr();
    const nextWeek = format(addDays(new Date(), 7), 'yyyy-MM-dd');

    switch (view as SmartList) {
      case 'inbox':
        filtered = filtered.filter((t) => !t.completed && (!t.listId || t.listId === 'inbox'));
        break;
      case 'today':
        filtered = filtered.filter((t) => !t.completed && t.dueDate === today);
        break;
      case 'tomorrow':
        filtered = filtered.filter((t) => !t.completed && t.dueDate === tomorrow);
        break;
      case 'upcoming':
        filtered = filtered.filter(
          (t) => !t.completed && t.dueDate && t.dueDate >= today && t.dueDate <= nextWeek
        );
        break;
      case 'all':
        filtered = filtered.filter((t) => !t.completed);
        break;
      case 'completed':
        filtered = filtered.filter((t) => t.completed);
        break;
      default:
        // Custom list
        filtered = filtered.filter((t) => !t.completed && t.listId === view);
    }
  } else {
    filtered = filtered.filter((t) => !t.completed);
  }

  // Search
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (t) => t.title.toLowerCase().includes(q) || t.note.toLowerCase().includes(q)
    );
  }

  return filtered;
}

// ── Task sorting ──────────────────────────────────────────────
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2, none: 3 };

export function sortTasks(tasks: Task[], order: SortOrder): Task[] {
  const arr = [...tasks];
  switch (order) {
    case 'priority':
      return arr.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    case 'date':
      return arr.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
    case 'title':
      return arr.sort((a, b) => a.title.localeCompare(b.title));
    case 'created':
      return arr.sort((a, b) => b.createdAt - a.createdAt);
    case 'manual':
    default:
      return arr.sort((a, b) => a.order - b.order);
  }
}

// ── Completed tasks ───────────────────────────────────────────
export function getCompletedTasks(tasks: Task[], view: string): Task[] {
  if (view === 'completed') return [];
  const completed = tasks.filter((t) => t.completed);
  if (['inbox', 'today', 'tomorrow', 'upcoming', 'all'].includes(view)) return completed;
  return completed.filter((t) => t.listId === view);
}

// ── View label ────────────────────────────────────────────────
export function getViewLabel(view: string, lists: TaskList[]): string {
  const smart: Record<string, string> = {
    inbox: 'Inbox',
    today: 'Today',
    tomorrow: 'Tomorrow',
    upcoming: 'Next 7 Days',
    all: 'All Tasks',
    completed: 'Completed',
  };
  if (smart[view]) return smart[view];
  return lists.find((l) => l.id === view)?.name ?? 'Tasks';
}

// ── Time formatting ───────────────────────────────────────────
export function formatSeconds(secs: number): string {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function formatMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ── Seed data ─────────────────────────────────────────────────
export function hasSeedData(tasks: Task[]): boolean {
  return tasks.length > 0;
}

export function createSeedTasks(): Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[] {
  const today = todayStr();
  return [
    {
      title: 'Review project proposal',
      note: 'Check the budget and timeline estimates',
      listId: 'inbox',
      priority: 'high',
      dueDate: today,
      startTime: null,
      endTime: null,
      tags: ['work'],
      subtasks: [
        { id: nanoid(), title: 'Read executive summary', done: true },
        { id: nanoid(), title: 'Review budget breakdown', done: false },
      ],
      completed: false,
      completedAt: null,
      order: 1,
      pomosEstimated: 2,
      pomosActual: 0,
    },
    {
      title: 'Buy groceries',
      note: 'Milk, eggs, bread, fruits',
      listId: 'inbox',
      priority: 'medium',
      dueDate: today,
      startTime: null,
      endTime: null,
      tags: ['personal'],
      subtasks: [],
      completed: false,
      completedAt: null,
      order: 2,
      pomosEstimated: 0,
      pomosActual: 0,
    },
    {
      title: 'Read "Atomic Habits"',
      note: 'Start with chapter 3',
      listId: 'inbox',
      priority: 'low',
      dueDate: null,
      startTime: null,
      endTime: null,
      tags: ['personal'],
      subtasks: [],
      completed: false,
      completedAt: null,
      order: 3,
      pomosEstimated: 3,
      pomosActual: 1,
    },
    {
      title: 'Setup Pomodoro workflow',
      note: 'Try the 25/5 split for a week',
      listId: 'inbox',
      priority: 'none',
      dueDate: null,
      startTime: null,
      endTime: null,
      tags: [],
      subtasks: [],
      completed: true,
      completedAt: Date.now() - 3600000,
      order: 4,
      pomosEstimated: 1,
      pomosActual: 1,
    },
  ];
}
