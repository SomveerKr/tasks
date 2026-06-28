import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, addMonths, subMonths, addWeeks, subWeeks,
  addDays, subDays, isToday, isSameMonth, isSameDay, parseISO,
  startOfDay, getHours, getMinutes, differenceInMinutes, setHours, setMinutes,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, X, Calendar, Flag, List, Clock } from 'lucide-react';
import { useTaskStore, useUIStore, useListStore } from '../store';
import { Task, Priority } from '../types/task.types';
import { PRIORITIES } from '../lib/constants';
import { showToast } from '../components/shared/Toast';
import { SoundEngine } from '../lib/soundEngine';
import { nanoid } from '../lib/utils';

// ── Helpers ─────────────────────────────────────────────────────────────────
function dateStr(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatDisplayTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'pm' : 'am';
  const displayH = h % 12 || 12;
  return m === 0 ? `${displayH}${period}` : `${displayH}:${String(m).padStart(2, '0')}${period}`;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAY_START_HOUR = 7; // scroll to 7am by default
const SLOT_HEIGHT = 56; // px per hour
const PIXELS_PER_MIN = SLOT_HEIGHT / 60;

// ── Calendar Add Modal ───────────────────────────────────────────────────────
interface AddTaskModalProps {
  initialDate: string;
  initialStartTime?: string | null;
  initialEndTime?: string | null;
  onClose: () => void;
  editTask?: Task | null;
}

function CalendarTaskModal({ initialDate, initialStartTime, initialEndTime, onClose, editTask }: AddTaskModalProps) {
  const { addTask, updateTask } = useTaskStore();
  const { lists } = useListStore();

  const [title, setTitle] = useState(editTask?.title ?? '');
  const [dueDate, setDueDate] = useState(editTask?.dueDate ?? initialDate);
  const [startTime, setStartTime] = useState(editTask?.startTime ?? initialStartTime ?? '09:00');
  const [endTime, setEndTime] = useState(editTask?.endTime ?? initialEndTime ?? '10:00');
  const [hasTime, setHasTime] = useState(!!(editTask?.startTime ?? initialStartTime));
  const [priority, setPriority] = useState<Priority>(editTask?.priority ?? 'none');
  const [listId, setListId] = useState(editTask?.listId ?? 'inbox');
  const [note, setNote] = useState(editTask?.note ?? '');
  const [saving, setSaving] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);
  useEffect(() => { titleRef.current?.focus(); }, []);

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (editTask) {
        await updateTask(editTask.id, {
          title: title.trim(),
          note,
          dueDate,
          startTime: hasTime ? startTime : null,
          endTime: hasTime ? endTime : null,
          priority,
          listId,
        });
        showToast('Task updated', 'success');
      } else {
        await SoundEngine.onTaskAdd();
        await addTask({
          title: title.trim(),
          note,
          listId,
          priority,
          dueDate,
          startTime: hasTime ? startTime : null,
          endTime: hasTime ? endTime : null,
          tags: [],
          subtasks: [],
          completed: false,
          completedAt: null,
          pomosEstimated: 0,
          pomosActual: 0,
        });
        showToast('Task added', 'success');
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSave(); }
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal cal-task-modal" style={{ minWidth: 420, maxWidth: 500 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={16} color="var(--accent)" />
            </div>
            <h2 className="modal-title" style={{ margin: 0 }}>{editTask ? 'Edit Task' : 'Add Task'}</h2>
          </div>
          <button className="detail-close-btn" onClick={onClose}><X size={16} /></button>
        </div>

        {/* Title */}
        <input
          ref={titleRef}
          className="modal-input"
          placeholder="Task title…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ marginBottom: 12 }}
        />

        {/* Note */}
        <textarea
          className="modal-input"
          placeholder="Add a note (optional)…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          style={{ height: 'auto', resize: 'vertical', padding: '8px 12px', marginBottom: 12 }}
        />

        {/* Date & Time row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: 5 }}>Date</label>
            <input
              type="date"
              className="modal-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              style={{ margin: 0, height: 36 }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: 5 }}>
              <input
                type="checkbox"
                checked={hasTime}
                onChange={(e) => setHasTime(e.target.checked)}
                style={{ marginRight: 6, accentColor: 'var(--accent)' }}
              />
              Time
            </label>
            {hasTime && (
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  type="time"
                  className="modal-input"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    // auto-advance end time by 1h
                    const mins = timeToMinutes(e.target.value);
                    setEndTime(minutesToTime(mins + 60));
                  }}
                  style={{ margin: 0, height: 36, flex: 1 }}
                />
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>–</span>
                <input
                  type="time"
                  className="modal-input"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  style={{ margin: 0, height: 36, flex: 1 }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Priority & List row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: 5 }}>Priority</label>
            <div style={{ display: 'flex', gap: 4 }}>
              {PRIORITIES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPriority(p.id)}
                  title={p.label}
                  style={{
                    flex: 1,
                    height: 30,
                    borderRadius: 6,
                    border: `2px solid ${priority === p.id ? p.color : 'transparent'}`,
                    background: priority === p.id ? p.color + '22' : 'var(--bg-button)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: 5 }}>List</label>
            <select
              className="settings-select"
              value={listId}
              onChange={(e) => setListId(e.target.value)}
              style={{ width: '100%', height: 36 }}
            >
              <option value="inbox">Inbox</option>
              {lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="modal-actions">
          <button className="modal-btn cancel" onClick={onClose}>Cancel</button>
          <button className="modal-btn confirm" onClick={handleSave} disabled={!title.trim() || saving}>
            {saving ? 'Saving…' : editTask ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Month View ───────────────────────────────────────────────────────────────
interface MonthViewProps {
  viewDate: Date;
  tasks: Task[];
  onDayClick: (date: string) => void;
  onTaskClick: (task: Task) => void;
}

function MonthView({ viewDate, tasks, onDayClick, onTaskClick }: MonthViewProps) {
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(viewDate), { weekStartsOn: 0 }),
    end: endOfWeek(endOfMonth(viewDate), { weekStartsOn: 0 }),
  });

  const getTasksForDay = (day: Date) => {
    const ds = dateStr(day);
    return tasks.filter((t) => t.dueDate === ds && !t.completed);
  };

  return (
    <div className="cal-month-grid">
      {/* Day headers */}
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
        <div key={d} className="cal-month-header-cell">{d}</div>
      ))}
      {/* Day cells */}
      {days.map((day) => {
        const ds = dateStr(day);
        const dayTasks = getTasksForDay(day);
        const inMonth = isSameMonth(day, viewDate);
        const todayDay = isToday(day);
        return (
          <div
            key={ds}
            className={`cal-month-cell ${!inMonth ? 'other-month' : ''} ${todayDay ? 'today' : ''}`}
            onClick={() => inMonth && onDayClick(ds)}
          >
            <div className="cal-month-day-num">
              <span className={todayDay ? 'cal-today-badge' : ''}>{format(day, 'd')}</span>
            </div>
            <div className="cal-month-events">
              {dayTasks.slice(0, 3).map((t) => (
                <div
                  key={t.id}
                  className={`cal-month-event priority-${t.priority}`}
                  onClick={(e) => { e.stopPropagation(); onTaskClick(t); }}
                  title={t.title}
                >
                  {t.startTime && (
                    <span className="cal-event-time">{formatDisplayTime(t.startTime)}</span>
                  )}
                  <span className="cal-event-title">{t.title}</span>
                </div>
              ))}
              {dayTasks.length > 3 && (
                <div className="cal-month-more" onClick={(e) => { e.stopPropagation(); onDayClick(ds); }}>
                  +{dayTasks.length - 3} more
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Time Grid (shared between Week and Day views) ────────────────────────────
interface TimeGridProps {
  days: Date[];
  tasks: Task[];
  onSlotClick: (date: string, time: string) => void;
  onTaskClick: (task: Task) => void;
}

function TimeGrid({ days, tasks, onSlotClick, onTaskClick }: TimeGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to DAY_START_HOUR on mount
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = DAY_START_HOUR * SLOT_HEIGHT - 20;
    }
  }, []);

  const getTimedTasksForDay = (day: Date) => {
    const ds = dateStr(day);
    return tasks.filter((t) => t.dueDate === ds && t.startTime && !t.completed);
  };

  const getAllDayTasksForDay = (day: Date) => {
    const ds = dateStr(day);
    return tasks.filter((t) => t.dueDate === ds && !t.startTime && !t.completed);
  };

  const getTaskStyle = (task: Task): React.CSSProperties => {
    if (!task.startTime) return {};
    const startMins = timeToMinutes(task.startTime);
    const endMins = task.endTime ? timeToMinutes(task.endTime) : startMins + 60;
    const top = startMins * PIXELS_PER_MIN;
    const height = Math.max((endMins - startMins) * PIXELS_PER_MIN, 22);
    return { top, height };
  };

  const handleGridClick = (e: React.MouseEvent, day: Date) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const totalMins = Math.floor(y / PIXELS_PER_MIN);
    const snapped = Math.floor(totalMins / 30) * 30; // snap to 30min
    const timeStr = minutesToTime(snapped);
    onSlotClick(dateStr(day), timeStr);
  };

  const allDaysAllDay = days.map(getAllDayTasksForDay);
  const hasAnyAllDay = allDaysAllDay.some((arr) => arr.length > 0);

  return (
    <div className="cal-timegrid">
      {/* Column headers */}
      <div className="cal-timegrid-header">
        <div className="cal-timegrid-gutter" />
        {days.map((day) => {
          const todayDay = isToday(day);
          return (
            <div key={dateStr(day)} className={`cal-timegrid-day-header ${todayDay ? 'today' : ''}`}>
              <span className="cal-timegrid-day-name">{format(day, 'EEE')}</span>
              <span className={`cal-timegrid-day-num ${todayDay ? 'cal-today-badge' : ''}`}>{format(day, 'd')}</span>
            </div>
          );
        })}
      </div>

      {/* All-day row */}
      {hasAnyAllDay && (
        <div className="cal-allday-row">
          <div className="cal-timegrid-gutter">
            <span className="cal-allday-label">all day</span>
          </div>
          {days.map((day, di) => (
            <div key={dateStr(day)} className="cal-allday-cell" onClick={() => onSlotClick(dateStr(day), '')}>
              {allDaysAllDay[di].slice(0, 2).map((t) => (
                <div
                  key={t.id}
                  className={`cal-allday-event priority-${t.priority}`}
                  onClick={(e) => { e.stopPropagation(); onTaskClick(t); }}
                  title={t.title}
                >
                  {t.title}
                </div>
              ))}
              {allDaysAllDay[di].length > 2 && (
                <div className="cal-month-more">+{allDaysAllDay[di].length - 2}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Scrollable time area */}
      <div className="cal-timegrid-scroll" ref={scrollRef}>
        <div className="cal-timegrid-body" style={{ height: 24 * SLOT_HEIGHT }}>
          {/* Hour labels */}
          <div className="cal-timegrid-gutter-col">
            {HOURS.map((h) => (
              <div key={h} className="cal-timegrid-hour-label" style={{ height: SLOT_HEIGHT }}>
                {h === 0 ? '' : format(setHours(setMinutes(new Date(), 0), h), 'h a')}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day) => {
            const timedTasks = getTimedTasksForDay(day);
            return (
              <div
                key={dateStr(day)}
                className={`cal-timegrid-col ${isToday(day) ? 'today' : ''}`}
                onClick={(e) => handleGridClick(e, day)}
              >
                {/* Hour slots */}
                {HOURS.map((h) => (
                  <div key={h} className="cal-timegrid-slot" style={{ height: SLOT_HEIGHT }}>
                    <div className="cal-timegrid-slot-half" />
                  </div>
                ))}

                {/* Task events */}
                {timedTasks.map((task) => {
                  const style = getTaskStyle(task);
                  const durationMins = task.endTime
                    ? timeToMinutes(task.endTime) - timeToMinutes(task.startTime!)
                    : 60;
                  const compact = durationMins < 45;
                  return (
                    <div
                      key={task.id}
                      className={`cal-timegrid-event priority-${task.priority} ${compact ? 'compact' : ''}`}
                      style={style}
                      onClick={(e) => { e.stopPropagation(); onTaskClick(task); }}
                      title={task.title}
                    >
                      {!compact && task.startTime && task.endTime && (
                        <span className="cal-event-time-range">
                          {formatDisplayTime(task.startTime)}–{formatDisplayTime(task.endTime)}
                        </span>
                      )}
                      <span className="cal-timegrid-event-title">{task.title}</span>
                    </div>
                  );
                })}

                {/* Current time indicator */}
                {isToday(day) && <CurrentTimeIndicator />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CurrentTimeIndicator() {
  const [mins, setMins] = useState(() => {
    const now = new Date();
    return getHours(now) * 60 + getMinutes(now);
  });

  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      setMins(getHours(now) * 60 + getMinutes(now));
    }, 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      className="cal-current-time"
      style={{ top: mins * PIXELS_PER_MIN }}
    />
  );
}

// ── Main Calendar Page ───────────────────────────────────────────────────────
export default function CalendarPage() {
  const { tasks } = useTaskStore();
  const { calendarView, calendarDate, setCalendarView, setCalendarDate } = useUIStore();

  const viewDate = parseISO(calendarDate);

  const [modalState, setModalState] = useState<{
    open: boolean;
    date: string;
    startTime?: string | null;
    endTime?: string | null;
    editTask?: Task | null;
  }>({ open: false, date: calendarDate });

  // Navigation
  const goBack = () => {
    if (calendarView === 'month') setCalendarDate(dateStr(subMonths(viewDate, 1)));
    else if (calendarView === 'week') setCalendarDate(dateStr(subWeeks(viewDate, 1)));
    else setCalendarDate(dateStr(subDays(viewDate, 1)));
  };

  const goForward = () => {
    if (calendarView === 'month') setCalendarDate(dateStr(addMonths(viewDate, 1)));
    else if (calendarView === 'week') setCalendarDate(dateStr(addWeeks(viewDate, 1)));
    else setCalendarDate(dateStr(addDays(viewDate, 1)));
  };

  const goToday = () => setCalendarDate(dateStr(new Date()));

  // Title text
  const titleText = (() => {
    if (calendarView === 'month') return format(viewDate, 'MMMM yyyy');
    if (calendarView === 'week') {
      const weekStart = startOfWeek(viewDate, { weekStartsOn: 0 });
      const weekEnd = endOfWeek(viewDate, { weekStartsOn: 0 });
      if (isSameMonth(weekStart, weekEnd)) return format(weekStart, 'MMMM yyyy');
      return `${format(weekStart, 'MMM')} – ${format(weekEnd, 'MMM yyyy')}`;
    }
    return format(viewDate, 'MMMM d, yyyy');
  })();

  // Week days
  const weekDays = eachDayOfInterval({
    start: startOfWeek(viewDate, { weekStartsOn: 0 }),
    end: endOfWeek(viewDate, { weekStartsOn: 0 }),
  });

  const openAdd = useCallback((date: string, startTime?: string | null, endTime?: string | null) => {
    setModalState({ open: true, date, startTime, endTime, editTask: null });
  }, []);

  const openEdit = useCallback((task: Task) => {
    setModalState({ open: true, date: task.dueDate ?? calendarDate, editTask: task });
  }, [calendarDate]);

  return (
    <div className="cal-page">
      {/* Calendar toolbar */}
      <div className="cal-toolbar">
        <div className="cal-toolbar-left">
          <button className="cal-nav-btn" onClick={goBack}><ChevronLeft size={16} /></button>
          <button className="cal-today-btn" onClick={goToday}>Today</button>
          <button className="cal-nav-btn" onClick={goForward}><ChevronRight size={16} /></button>
          <h2 className="cal-title">{titleText}</h2>
        </div>

        <div className="cal-toolbar-right">
          <button
            className="cal-add-btn"
            onClick={() => openAdd(calendarView === 'day' ? calendarDate : dateStr(new Date()))}
            title="Add task"
          >
            <Plus size={16} /> Add Task
          </button>
          <div className="cal-view-switcher">
            {(['month', 'week', 'day'] as const).map((v) => (
              <button
                key={v}
                className={`cal-view-btn ${calendarView === v ? 'active' : ''}`}
                onClick={() => setCalendarView(v)}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Calendar content */}
      <div className="cal-content">
        {calendarView === 'month' && (
          <MonthView
            viewDate={viewDate}
            tasks={tasks}
            onDayClick={(date) => openAdd(date)}
            onTaskClick={openEdit}
          />
        )}
        {calendarView === 'week' && (
          <TimeGrid
            days={weekDays}
            tasks={tasks}
            onSlotClick={(date, time) => openAdd(date, time || null, time ? minutesToTime(timeToMinutes(time) + 60) : null)}
            onTaskClick={openEdit}
          />
        )}
        {calendarView === 'day' && (
          <TimeGrid
            days={[viewDate]}
            tasks={tasks}
            onSlotClick={(date, time) => openAdd(date, time || null, time ? minutesToTime(timeToMinutes(time) + 60) : null)}
            onTaskClick={openEdit}
          />
        )}
      </div>

      {/* Add/Edit modal */}
      {modalState.open && (
        <CalendarTaskModal
          initialDate={modalState.date}
          initialStartTime={modalState.startTime}
          initialEndTime={modalState.endTime}
          editTask={modalState.editTask}
          onClose={() => setModalState((s) => ({ ...s, open: false }))}
        />
      )}
    </div>
  );
}
