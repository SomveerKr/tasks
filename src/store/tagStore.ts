import { create } from 'zustand';
import { Tag } from '../types/task.types';
import { nanoid } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { toSnakeCase, toCamelCase } from '../lib/dbMapper';

interface TagState {
  tags: Tag[];
  addTag: (name: string) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;
  fetchTags: () => Promise<void>;
  clearTags: () => void;
}

function rowToTag(row: Record<string, unknown>): Tag {
  const camel = toCamelCase(row);
  return {
    id: camel.id as string,
    name: camel.name as string,
    createdAt: camel.createdAt as number,
  };
}

export const useTagStore = create<TagState>()((set, get) => ({
  tags: [],

  fetchTags: async () => {
    const { data, error } = await supabase
      .from('tags')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) {
      console.error('Failed to fetch tags:', error.message);
      return;
    }
    set({ tags: (data ?? []).map(rowToTag) });
  },

  addTag: async (name) => {
    const newTag: Tag = { id: nanoid(), name, createdAt: Date.now() };

    // Optimistic
    set((s) => ({ tags: [...s.tags, newTag] }));

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const dbRow = toSnakeCase({ ...newTag, userId: user.id });
    const { error } = await supabase.from('tags').insert(dbRow);
    if (error) {
      console.error('Failed to insert tag:', error.message);
      set((s) => ({ tags: s.tags.filter((t) => t.id !== newTag.id) }));
    }
  },

  deleteTag: async (id) => {
    const prev = get().tags;
    set((s) => ({ tags: s.tags.filter((t) => t.id !== id) }));

    const { error } = await supabase.from('tags').delete().eq('id', id);
    if (error) {
      console.error('Failed to delete tag:', error.message);
      set({ tags: prev });
    }
  },

  clearTags: () => set({ tags: [] }),
}));
