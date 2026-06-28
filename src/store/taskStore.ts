import { create } from 'zustand';
import { Task } from '../types/task.types';
import { nanoid } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { toSnakeCase, toCamelCase } from '../lib/dbMapper';

interface TaskState {
  tasks: Task[];
  isFetching: boolean;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => Promise<Task>;
  updateTask: (id: string, patch: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  reorderTasks: (tasks: Task[]) => void;
  fetchTasks: () => Promise<void>;
  clearTasks: () => void;
}

/** Convert a Supabase row (snake_case) to our Task type (camelCase) */
function rowToTask(row: Record<string, unknown>): Task {
  const camel = toCamelCase(row);
  return {
    id: camel.id as string,
    title: camel.title as string,
    note: camel.note as string,
    listId: (camel.listId as string) ?? 'inbox',
    priority: camel.priority as Task['priority'],
    dueDate: (camel.dueDate as string | null) ?? null,
    startTime: (camel.startTime as string | null) ?? null,
    endTime: (camel.endTime as string | null) ?? null,
    tags: (camel.tags as string[]) ?? [],
    subtasks: (camel.subtasks as Task['subtasks']) ?? [],
    completed: (camel.completed as boolean) ?? false,
    completedAt: (camel.completedAt as number | null) ?? null,
    createdAt: camel.createdAt as number,
    updatedAt: camel.updatedAt as number,
    order: (camel.order as number) ?? 0,
    pomosEstimated: (camel.pomosEstimated as number) ?? 0,
    pomosActual: (camel.pomosActual as number) ?? 0,
  };
}

export const useTaskStore = create<TaskState>()((set, get) => ({
  tasks: [],
  isFetching: false,

  fetchTasks: async () => {
    set({ isFetching: true });
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('order', { ascending: true });
    if (error) {
      console.error('Failed to fetch tasks:', error.message);
      set({ isFetching: false });
      return;
    }
    set({ tasks: (data ?? []).map(rowToTask), isFetching: false });
  },

  addTask: async (task) => {
    const maxOrder = get().tasks.reduce((m, t) => Math.max(m, t.order), 0);
    const now = Date.now();
    const newTask: Task = {
      ...task,
      id: nanoid(),
      createdAt: now,
      updatedAt: now,
      order: maxOrder + 1,
    };

    // Optimistic update
    set((s) => ({ tasks: [...s.tasks, newTask] }));

    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return newTask;

    const dbRow = toSnakeCase({
      ...newTask,
      userId: user.id,
    });
    // Remove any undefined values
    Object.keys(dbRow).forEach((k) => dbRow[k] === undefined && delete dbRow[k]);

    const { error } = await supabase.from('tasks').insert(dbRow);
    if (error) {
      console.error('Failed to insert task:', error.message);
      // Rollback optimistic update
      set((s) => ({ tasks: s.tasks.filter((t) => t.id !== newTask.id) }));
    }
    return newTask;
  },

  updateTask: async (id, patch) => {
    const fullPatch = { ...patch, updatedAt: Date.now() };

    // Optimistic update
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...fullPatch } : t)),
    }));

    const dbPatch = toSnakeCase(fullPatch);
    // Don't send 'id' or 'userId' in the update payload
    delete dbPatch.id;
    delete dbPatch.user_id;

    const { error } = await supabase.from('tasks').update(dbPatch).eq('id', id);
    if (error) {
      console.error('Failed to update task:', error.message);
    }
  },

  deleteTask: async (id) => {
    const prev = get().tasks;
    // Optimistic update
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));

    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) {
      console.error('Failed to delete task:', error.message);
      set({ tasks: prev }); // Rollback
    }
  },

  toggleTask: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;
    const patch: Partial<Task> = {
      completed: !task.completed,
      completedAt: !task.completed ? Date.now() : null,
    };
    await get().updateTask(id, patch);
  },

  reorderTasks: (tasks) => {
    set({ tasks });
    // Batch update order values in background
    const updates = tasks.map((t, i) => ({ id: t.id, order: i }));
    Promise.all(
      updates.map(({ id, order }) =>
        supabase.from('tasks').update({ order, updated_at: Date.now() }).eq('id', id)
      )
    ).catch((err) => console.error('Failed to persist reorder:', err));
  },

  clearTasks: () => set({ tasks: [] }),
}));
