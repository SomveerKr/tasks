-- ============================================================
-- Supabase Migration for Tasks App
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Enable UUID extension (usually already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ──────────────────────────────────────────────────────────────
-- Tasks table
-- ──────────────────────────────────────────────────────────────
CREATE TABLE public.tasks (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  list_id TEXT NOT NULL DEFAULT 'inbox',
  priority TEXT NOT NULL DEFAULT 'none' CHECK (priority IN ('none','low','medium','high')),
  due_date TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  subtasks JSONB NOT NULL DEFAULT '[]',
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at BIGINT,
  created_at BIGINT NOT NULL DEFAULT (extract(epoch from now()) * 1000)::bigint,
  updated_at BIGINT NOT NULL DEFAULT (extract(epoch from now()) * 1000)::bigint,
  "order" INTEGER NOT NULL DEFAULT 0,
  pomos_estimated INTEGER NOT NULL DEFAULT 0,
  pomos_actual INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own tasks" ON public.tasks
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_tasks_user_id ON public.tasks(user_id);

-- ──────────────────────────────────────────────────────────────
-- Custom Lists table
-- ──────────────────────────────────────────────────────────────
CREATE TABLE public.lists (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#FD5553',
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at BIGINT NOT NULL DEFAULT (extract(epoch from now()) * 1000)::bigint
);

ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own lists" ON public.lists
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_lists_user_id ON public.lists(user_id);

-- ──────────────────────────────────────────────────────────────
-- Tags table
-- ──────────────────────────────────────────────────────────────
CREATE TABLE public.tags (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at BIGINT NOT NULL DEFAULT (extract(epoch from now()) * 1000)::bigint
);

ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own tags" ON public.tags
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_tags_user_id ON public.tags(user_id);

-- ──────────────────────────────────────────────────────────────
-- User Settings table (preferences synced across devices)
-- ──────────────────────────────────────────────────────────────
CREATE TABLE public.user_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  dark_mode BOOLEAN NOT NULL DEFAULT false,
  accent_color TEXT NOT NULL DEFAULT '#FD5553',
  default_list TEXT NOT NULL DEFAULT 'inbox',
  show_completed BOOLEAN NOT NULL DEFAULT true,
  week_start INTEGER NOT NULL DEFAULT 0,
  pomo_focus INTEGER NOT NULL DEFAULT 25,
  pomo_short INTEGER NOT NULL DEFAULT 5,
  pomo_long INTEGER NOT NULL DEFAULT 15,
  pomo_sessions INTEGER NOT NULL DEFAULT 4,
  alarm_sound TEXT NOT NULL DEFAULT 'Timer',
  alarm_volume INTEGER NOT NULL DEFAULT 80,
  bgm_id TEXT NOT NULL DEFAULT 'mute',
  bgm_volume INTEGER NOT NULL DEFAULT 50,
  task_complete_sound BOOLEAN NOT NULL DEFAULT true
);

ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own settings" ON public.user_settings
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
