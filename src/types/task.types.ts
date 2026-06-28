export type Priority = 'none' | 'low' | 'medium' | 'high';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  note: string;
  listId: string;
  priority: Priority;
  dueDate: string | null;
  startTime: string | null;  // HH:mm format, e.g. "09:30"
  endTime: string | null;    // HH:mm format, e.g. "10:30"
  tags: string[];
  subtasks: Subtask[];
  completed: boolean;
  completedAt: number | null;
  createdAt: number;
  updatedAt: number;
  order: number;
  pomosEstimated: number;
  pomosActual: number;
}

export interface TaskList {
  id: string;
  name: string;
  color: string;
  order: number;
  createdAt: number;
}

export interface Tag {
  id: string;
  name: string;
  createdAt: number;
}

export type SmartList = 'inbox' | 'today' | 'tomorrow' | 'upcoming' | 'all' | 'completed';

export type SortOrder = 'manual' | 'priority' | 'date' | 'title' | 'created';
