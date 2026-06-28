import { create } from 'zustand';
import { TaskList } from '../types/task.types';
import { nanoid } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { toSnakeCase, toCamelCase } from '../lib/dbMapper';

interface ListState {
  lists: TaskList[];
  addList: (list: Omit<TaskList, 'id' | 'createdAt' | 'order'>) => Promise<void>;
  updateList: (id: string, patch: Partial<TaskList>) => Promise<void>;
  deleteList: (id: string) => Promise<void>;
  fetchLists: () => Promise<void>;
  clearLists: () => void;
}

function rowToList(row: Record<string, unknown>): TaskList {
  const camel = toCamelCase(row);
  return {
    id: camel.id as string,
    name: camel.name as string,
    color: camel.color as string,
    order: (camel.order as number) ?? 0,
    createdAt: camel.createdAt as number,
  };
}

export const useListStore = create<ListState>()((set, get) => ({
  lists: [],

  fetchLists: async () => {
    const { data, error } = await supabase
      .from('lists')
      .select('*')
      .order('order', { ascending: true });
    if (error) {
      console.error('Failed to fetch lists:', error.message);
      return;
    }
    set({ lists: (data ?? []).map(rowToList) });
  },

  addList: async (list) => {
    const maxOrder = get().lists.reduce((m, l) => Math.max(m, l.order), 0);
    const newList: TaskList = {
      ...list,
      id: nanoid(),
      createdAt: Date.now(),
      order: maxOrder + 1,
    };

    // Optimistic
    set((s) => ({ lists: [...s.lists, newList] }));

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const dbRow = toSnakeCase({ ...newList, userId: user.id });
    const { error } = await supabase.from('lists').insert(dbRow);
    if (error) {
      console.error('Failed to insert list:', error.message);
      set((s) => ({ lists: s.lists.filter((l) => l.id !== newList.id) }));
    }
  },

  updateList: async (id, patch) => {
    set((s) => ({
      lists: s.lists.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));

    const dbPatch = toSnakeCase(patch);
    delete dbPatch.id;
    delete dbPatch.user_id;

    const { error } = await supabase.from('lists').update(dbPatch).eq('id', id);
    if (error) {
      console.error('Failed to update list:', error.message);
    }
  },

  deleteList: async (id) => {
    const prev = get().lists;
    set((s) => ({ lists: s.lists.filter((l) => l.id !== id) }));

    const { error } = await supabase.from('lists').delete().eq('id', id);
    if (error) {
      console.error('Failed to delete list:', error.message);
      set({ lists: prev });
    }
  },

  clearLists: () => set({ lists: [] }),
}));
