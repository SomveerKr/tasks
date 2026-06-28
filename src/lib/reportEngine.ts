import { Task, TaskList } from '../types/task.types';
import { ReportData, DayStats, ReportPeriod, ActivityItem } from '../types/report.types';
import {
  format, startOfWeek, endOfWeek, startOfMonth, endOfMonth,
  startOfYear, endOfYear, eachDayOfInterval, parseISO, addWeeks,
  addMonths, addYears, subWeeks, subMonths, subYears
} from 'date-fns';
import { todayStr } from './utils';

// ── Period navigation ─────────────────────────────────────────
export function getDateRange(period: ReportPeriod, offset: number): { start: Date; end: Date } {
  const now = new Date();
  if (period === 'week') {
    const base = offset === 0 ? now : offset > 0 ? addWeeks(now, offset) : subWeeks(now, -offset);
    return { start: startOfWeek(base, { weekStartsOn: 1 }), end: endOfWeek(base, { weekStartsOn: 1 }) };
  }
  if (period === 'month') {
    const base = offset === 0 ? now : offset > 0 ? addMonths(now, offset) : subMonths(now, -offset);
    return { start: startOfMonth(base), end: endOfMonth(base) };
  }
  // year
  const base = offset === 0 ? now : offset > 0 ? addYears(now, offset) : subYears(now, -offset);
  return { start: startOfYear(base), end: endOfYear(base) };
}

export function getPeriodLabel(period: ReportPeriod, offset: number): string {
  const { start, end } = getDateRange(period, offset);
  if (period === 'week') return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`;
  if (period === 'month') return format(start, 'MMMM yyyy');
  return format(start, 'yyyy');
}

// ── Core analytics computation ────────────────────────────────
export function computeReportData(
  tasks: Task[],
  lists: TaskList[],
  period: ReportPeriod,
  offset: number,
  focusDuration: number
): ReportData {
  const { start, end } = getDateRange(period, offset);
  const days = eachDayOfInterval({ start, end });

  const dayStats: DayStats[] = days.map((d) => {
    const dateStr = format(d, 'yyyy-MM-dd');
    const completed = tasks.filter(
      (t) => t.completed && t.completedAt &&
        format(new Date(t.completedAt), 'yyyy-MM-dd') === dateStr
    );
    const created = tasks.filter(
      (t) => format(new Date(t.createdAt), 'yyyy-MM-dd') === dateStr
    );
    const pomos = completed.reduce((acc, t) => acc + t.pomosActual, 0);
    return {
      date: dateStr,
      tasksCompleted: completed.length,
      tasksCreated: created.length,
      focusMinutes: pomos * focusDuration,
      pomosCompleted: pomos,
    };
  });

  // Streak
  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 0;
  const allDays = [...dayStats].reverse();
  for (let i = 0; i < allDays.length; i++) {
    if (allDays[i].tasksCompleted > 0) {
      streak++;
      if (i === 0 || allDays[i - 1].tasksCompleted > 0) currentStreak = streak;
    } else {
      streak = 0;
    }
    longestStreak = Math.max(longestStreak, streak);
  }

  const totalCompleted = dayStats.reduce((a, d) => a + d.tasksCompleted, 0);
  const totalFocusMinutes = dayStats.reduce((a, d) => a + d.focusMinutes, 0);
  const activeTasks = tasks.filter((t) => !t.completed).length;
  const completionRate = totalCompleted + activeTasks > 0
    ? Math.round((totalCompleted / (totalCompleted + activeTasks)) * 100)
    : 0;

  // By list
  const listMap = new Map<string, number>();
  tasks
    .filter((t) => t.completed && t.completedAt &&
      format(new Date(t.completedAt), 'yyyy-MM-dd') >= format(start, 'yyyy-MM-dd') &&
      format(new Date(t.completedAt), 'yyyy-MM-dd') <= format(end, 'yyyy-MM-dd'))
    .forEach((t) => {
      listMap.set(t.listId, (listMap.get(t.listId) ?? 0) + 1);
    });

  const byList = Array.from(listMap.entries()).map(([listId, count]) => {
    const list = lists.find((l) => l.id === listId);
    return {
      listId,
      listName: list?.name ?? (listId === 'inbox' ? 'Inbox' : listId),
      color: list?.color ?? '#FD5553',
      count,
    };
  }).sort((a, b) => b.count - a.count).slice(0, 8);

  // Recent activity
  const recentActivity: ActivityItem[] = tasks
    .filter((t) => t.completed && t.completedAt)
    .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
    .slice(0, 20)
    .map((t) => ({
      id: t.id,
      type: 'completed' as const,
      taskTitle: t.title,
      listName: lists.find((l) => l.id === t.listId)?.name ?? 'Inbox',
      timestamp: t.completedAt!,
    }));

  return {
    period,
    startDate: format(start, 'yyyy-MM-dd'),
    endDate: format(end, 'yyyy-MM-dd'),
    days: dayStats,
    summary: {
      totalCompleted,
      totalFocusMinutes,
      currentStreak,
      longestStreak,
      completionRate,
      avgTasksPerDay: days.length > 0 ? Math.round((totalCompleted / days.length) * 10) / 10 : 0,
      avgFocusMinutesPerDay: days.length > 0 ? Math.round(totalFocusMinutes / days.length) : 0,
    },
    byList,
    recentActivity,
  };
}

// ── Year heatmap (52 weeks) ───────────────────────────────────
export function computeYearHeatmap(tasks: Task[]): Map<string, number> {
  const map = new Map<string, number>();
  tasks
    .filter((t) => t.completed && t.completedAt)
    .forEach((t) => {
      const d = format(new Date(t.completedAt!), 'yyyy-MM-dd');
      map.set(d, (map.get(d) ?? 0) + 1);
    });
  return map;
}

export function getHeatmapLevel(count: number): string {
  if (count === 0) return '';
  if (count <= 2) return 'l1';
  if (count <= 4) return 'l2';
  if (count <= 6) return 'l3';
  if (count <= 8) return 'l4';
  return 'l5';
}
