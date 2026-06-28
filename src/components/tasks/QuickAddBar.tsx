import React, { useState, useRef, useEffect } from 'react';
import { Calendar, Flag, List, Tag, Timer } from 'lucide-react';
import { useTaskStore, useUIStore, useListStore, useTagStore } from '../../store';
import { SoundEngine } from '../../lib/soundEngine';
import { todayStr, tomorrowStr } from '../../lib/utils';
import { PRIORITIES } from '../../lib/constants';
import { Priority } from '../../types/task.types';
import MiniCalendar from './MiniCalendar';
import { showToast } from '../shared/Toast';
import { FaCheck } from 'react-icons/fa';

export default function QuickAddBar() {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState<string | null>(todayStr());
  const [priority, setPriority] = useState<Priority>('none');
  const [listId, setListId] = useState('inbox');
  const [tags, setTags] = useState<string[]>([]);
  const [calOpen, setCalOpen] = useState(false);
  const [prioOpen, setPrioOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [pomosEstimated, setPomosEstimated] = useState(0);

  const { addTask } = useTaskStore();
  const { currentView } = useUIStore();
  const { lists } = useListStore();
  const { tags: allTags } = useTagStore();
  const inputRef = useRef<HTMLInputElement>(null);

  // When view changes to a custom list, pre-select it
  useEffect(() => {
    const isCustom = !['inbox','today','tomorrow','upcoming','all','completed'].includes(currentView);
    if (isCustom) setListId(currentView);
    else setListId('inbox');
  }, [currentView]);

  const handleAdd = async () => {
    if (!title.trim()) return;
    // Play sound first — keeps call inside user-gesture context
    await SoundEngine.onTaskAdd();
    addTask({
      title: title.trim(),
      note: '',
      listId,
      priority,
      dueDate,
      startTime: null,
      endTime: null,
      tags,
      subtasks: [],
      completed: false,
      completedAt: null,
      pomosEstimated,
      pomosActual: 0,
    });
    showToast('Task added', 'success');
    setTitle('');
    setDueDate(todayStr());
    setPriority('none');
    setTags([]);
    setPomosEstimated(0);
    inputRef.current?.focus();
  };

  const priorityColor = PRIORITIES.find((p) => p.id === priority)?.color ?? 'var(--priority-none)';
  const datePill = dueDate === todayStr() ? 'Today' : dueDate === tomorrowStr() ? 'Tomorrow' : dueDate?.replace(/^\d{4}-/, '') ?? null;

  return (
    <div className="quick-add-wrap" style={{ position: 'relative' }}>
      <div className="quick-add-row">
        <div style={{ width: 18, height: 18, borderRadius: '50%', border: `1.5px solid ${priorityColor}`, flexShrink: 0 }} />
        <input
          ref={inputRef}
          className="quick-add-input"
          placeholder="Add a task…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
        />
        {/* Inline pomo counter */}
        <div className="quick-add-pomo-counter" onClick={(e) => e.stopPropagation()}>
          <button
            className="quick-pomo-btn"
            onClick={(e) => { e.stopPropagation(); setPomosEstimated(Math.max(0, pomosEstimated - 1)); }}
            title="Decrease pomodoros"
          >−</button>
          <span className="quick-pomo-display">
            <Timer size={11} style={{ opacity: 0.7 }} />
            <span className="quick-pomo-count">{pomosEstimated}</span>
          </span>
          <button
            className="quick-pomo-btn"
            onClick={(e) => { e.stopPropagation(); setPomosEstimated(pomosEstimated + 1); }}
            title="Increase pomodoros"
          >+</button>
        </div>
      </div>

      <div className="quick-add-toolbar">
        <div className="quick-tools">
          {/* Date */}
          <div style={{ position: 'relative' }}>
            <button
              className={`quick-tool-btn ${dueDate ? 'active' : ''}`}
              onClick={() => { setCalOpen((v) => !v); setPrioOpen(false); setListOpen(false); setTagOpen(false); }}
            >
              <Calendar size={13} />
              {datePill ?? 'Date'}
            </button>
            {calOpen && (
              <div style={{ position: 'absolute', top: '110%', left: 0, zIndex: 300 }}>
                <MiniCalendar
                  value={dueDate}
                  onChange={(d) => { setDueDate(d); setCalOpen(false); }}
                  onClose={() => setCalOpen(false)}
                />
              </div>
            )}
          </div>

          {/* Priority */}
          <div style={{ position: 'relative' }}>
            <button
              className={`quick-tool-btn ${priority !== 'none' ? 'active' : ''}`}
              onClick={() => { setPrioOpen((v) => !v); setCalOpen(false); setListOpen(false); setTagOpen(false); }}
            >
              <Flag size={13} />
              {priority !== 'none' ? PRIORITIES.find((p) => p.id === priority)?.label : 'Priority'}
            </button>
            {prioOpen && (
              <div className="sort-dropdown" style={{ left: 0, right: 'auto', minWidth: 140 }}>
                {PRIORITIES.map((p) => (
                  <div key={p.id} className="priority-option" onClick={() => { setPriority(p.id); setPrioOpen(false); }}>
                    <div className={`priority-dot ${p.id}`} />
                    {p.label}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* List */}
          <div style={{ position: 'relative' }}>
            <button
              className="quick-tool-btn"
              onClick={() => { setListOpen((v) => !v); setCalOpen(false); setPrioOpen(false); setTagOpen(false); }}
            >
              <List size={13} />
              {lists.find((l) => l.id === listId)?.name ?? 'Inbox'}
            </button>
            {listOpen && (
              <div className="sort-dropdown" style={{ left: 0, right: 'auto', minWidth: 140 }}>
                <div className="sort-option" onClick={() => { setListId('inbox'); setListOpen(false); }}>
                  Inbox
                </div>
                {lists.map((l) => (
                  <div key={l.id} className="sort-option" style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    onClick={() => { setListId(l.id); setListOpen(false); }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: l.color }} />
                    {l.name}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tag */}
          {allTags.length > 0 && (
            <div style={{ position: 'relative' }}>
              <button
                className={`quick-tool-btn ${tags.length > 0 ? 'active' : ''}`}
                onClick={() => { setTagOpen((v) => !v); setCalOpen(false); setPrioOpen(false); setListOpen(false); }}
              >
                <Tag size={13} />
                {tags.length > 0 ? tags.join(', ') : 'Tags'}
              </button>
              {tagOpen && (
                <div className="sort-dropdown" style={{ left: 0, right: 'auto', minWidth: 140 }}>
                  {allTags.map((t) => (
                    <div key={t.id} className={`sort-option ${tags.includes(t.name) ? 'active' : ''}`}
                      onClick={() => {
                        setTags((prev) =>
                          prev.includes(t.name) ? prev.filter((x) => x !== t.name) : [...prev, t.name]
                        );
                      }}>
                      # {t.name} {tags.includes(t.name) && <FaCheck size={11} style={{ marginLeft: 'auto' }} />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button className="quick-add-submit" onClick={handleAdd}>
          Add
        </button>
      </div>
    </div>
  );
}
