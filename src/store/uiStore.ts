import { create } from 'zustand';
import { SortOrder } from '../types/task.types';

type CurrentView = 'inbox' | 'today' | 'tomorrow' | 'upcoming' | 'all' | 'completed' | 'calendar' | string;
type CalendarView = 'month' | 'week' | 'day';

interface UIState {
  currentView: CurrentView;
  currentTag: string | null;
  selectedTaskId: string | null;
  sortOrder: SortOrder;
  searchQuery: string;
  pomoOpen: boolean;
  wnOpen: boolean;
  settingsOpen: boolean;
  reportsOpen: boolean;
  completedExpanded: boolean;
  sidebarOpen: boolean;
  calendarView: CalendarView;
  calendarDate: string; // yyyy-MM-dd

  setView: (view: CurrentView) => void;
  setTag: (tag: string | null) => void;
  selectTask: (id: string | null) => void;
  setSortOrder: (order: SortOrder) => void;
  setSearch: (q: string) => void;
  togglePomo: () => void;
  toggleWn: () => void;
  openSettings: () => void;
  closeSettings: () => void;
  openReports: () => void;
  closeReports: () => void;
  toggleCompletedExpanded: () => void;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  setCalendarView: (v: CalendarView) => void;
  setCalendarDate: (d: string) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  currentView: 'inbox',
  currentTag: null,
  selectedTaskId: null,
  sortOrder: 'manual',
  searchQuery: '',
  pomoOpen: false,
  wnOpen: false,
  settingsOpen: false,
  reportsOpen: false,
  completedExpanded: false,
  sidebarOpen: false,
  calendarView: 'month',
  calendarDate: new Date().toISOString().slice(0, 10),

  setView: (view) => set({ currentView: view, currentTag: null, selectedTaskId: null, sidebarOpen: false }),
  setTag: (tag) => set({ currentTag: tag, currentView: 'all', selectedTaskId: null, sidebarOpen: false }),
  selectTask: (id) => set({ selectedTaskId: id }),
  setSortOrder: (order) => set({ sortOrder: order }),
  setSearch: (q) => set({ searchQuery: q }),
  togglePomo: () => set((s) => ({ pomoOpen: !s.pomoOpen, wnOpen: false })),
  toggleWn: () => set((s) => ({ wnOpen: !s.wnOpen })),
  openSettings: () => set({ settingsOpen: true }),
  closeSettings: () => set({ settingsOpen: false }),
  openReports: () => set({ reportsOpen: true }),
  closeReports: () => set({ reportsOpen: false }),
  toggleCompletedExpanded: () => set((s) => ({ completedExpanded: !s.completedExpanded })),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),
  setCalendarView: (v) => set({ calendarView: v }),
  setCalendarDate: (d) => set({ calendarDate: d }),
}));

