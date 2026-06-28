export interface DayStats {
  date: string;
  tasksCompleted: number;
  tasksCreated: number;
  focusMinutes: number;
  pomosCompleted: number;
}

export interface ReportSummary {
  totalCompleted: number;
  totalFocusMinutes: number;
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  avgTasksPerDay: number;
  avgFocusMinutesPerDay: number;
}

export interface ListBreakdown {
  listId: string;
  listName: string;
  color: string;
  count: number;
}

export interface ActivityItem {
  id: string;
  type: 'completed' | 'created' | 'deleted';
  taskTitle: string;
  listName: string;
  timestamp: number;
}

export interface ReportData {
  period: 'week' | 'month' | 'year';
  startDate: string;
  endDate: string;
  days: DayStats[];
  summary: ReportSummary;
  byList: ListBreakdown[];
  recentActivity: ActivityItem[];
}

export type ReportPeriod = 'week' | 'month' | 'year';
