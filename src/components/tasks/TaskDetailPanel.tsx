import React, { useState, useRef, useEffect } from 'react';
import { Task, Subtask, Priority } from '../../types/task.types';
import { useTaskStore, useListStore, useTagStore } from '../../store';
import { formatDate, nanoid } from '../../lib/utils';
import { SoundEngine } from '../../lib/soundEngine';
import { showToast } from '../shared/Toast';
import { PRIORITIES } from '../../lib/constants';
import {
  X, Trash2, Calendar, Flag, List, Tag, Plus, Timer, Clock
} from 'lucide-react';
import { FaCheck, FaStopwatch } from 'react-icons/fa';
import MiniCalendar from './MiniCalendar';

interface Props { task: Task; onClose: () => void; }

export default function TaskDetailPanel({ task, onClose }: Props) {
  const { updateTask, deleteTask, toggleTask } = useTaskStore();
  const { lists } = useListStore();
  const { tags: allTags } = useTagStore();

  const [calOpen, setCalOpen] = useState(false);
  const [prioOpen, setPrioOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [subtaskInput, setSubtaskInput] = useState('');

  const titleRef = useRef<HTMLTextAreaElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);

  const save = (patch: Partial<Task>) => updateTask(task.id, patch);

  const handleDelete = async () => {
    await SoundEngine.onTaskDelete();
    deleteTask(task.id);
    showToast('Task deleted');
    onClose();
  };

  const handleToggle = async () => {
    if (!task.completed) {
      await SoundEngine.onTaskComplete();
      showToast('Task completed!', 'success');
    }
    toggleTask(task.id);
  };

  const toggleSubtask = (sid: string) => {
    save({
      subtasks: task.subtasks.map((s) =>
        s.id === sid ? { ...s, done: !s.done } : s
      ),
    });
  };

  const addSubtask = () => {
    if (!subtaskInput.trim()) return;
    save({
      subtasks: [...task.subtasks, { id: nanoid(), title: subtaskInput.trim(), done: false }],
    });
    setSubtaskInput('');
  };

  const deleteSubtask = (sid: string) => {
    save({ subtasks: task.subtasks.filter((s) => s.id !== sid) });
  };

  const toggleTag = (tagName: string) => {
    const existing = task.tags.includes(tagName);
    save({ tags: existing ? task.tags.filter((t) => t !== tagName) : [...task.tags, tagName] });
  };

  const listName = lists.find((l) => l.id === task.listId)?.name ?? 'Inbox';
  const priorityInfo = PRIORITIES.find((p) => p.id === task.priority)!;

  return (
    <div className="detail-panel">
      {/* Header */}
      <div className="detail-header">
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="detail-close-btn" onClick={handleToggle} title={task.completed ? 'Mark incomplete' : 'Mark complete'}>
            {task.completed ? (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="7" fill="var(--accent)" />
                <path d="M4.5 8l2.5 2.5 4.5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ) : (
              <div style={{ width: 16, height: 16, borderRadius: '50%', border: `1.5px solid ${priorityInfo.color}` }} />
            )}
          </button>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="detail-delete-btn" onClick={handleDelete} title="Delete task">
            <Trash2 size={15} />
          </button>
          <button className="detail-close-btn" onClick={onClose} title="Close">
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="detail-body">
        {/* Title */}
        <textarea
          ref={titleRef}
          className="detail-title"
          defaultValue={task.title}
          onBlur={(e) => save({ title: e.target.value })}
          rows={2}
          style={{ width: '100%' }}
        />

        {/* Note */}
        <textarea
          ref={noteRef}
          className="detail-note"
          defaultValue={task.note}
          placeholder="Add a note…"
          onBlur={(e) => save({ note: e.target.value })}
          rows={3}
        />

        <div className="detail-divider" />

        {/* Due Date */}
        <div style={{ position: 'relative' }}>
          <div className="detail-row" onClick={() => { setCalOpen((v) => !v); setPrioOpen(false); setListOpen(false); setTagOpen(false); }}>
            <div className="detail-row-icon"><Calendar size={15} /></div>
            <span className="detail-row-label">Due Date</span>
            <span className="detail-row-value" style={{ color: task.dueDate ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
              {task.dueDate ? formatDate(task.dueDate) : 'No date'}
            </span>
          </div>
          {calOpen && (
            <div style={{ padding: '4px 0' }}>
              <MiniCalendar
                value={task.dueDate}
                onChange={(d) => { save({ dueDate: d }); setCalOpen(false); }}
                onClose={() => setCalOpen(false)}
              />
            </div>
          )}
        </div>

        {/* Time */}
        <div className="detail-row" style={{ cursor: 'default' }}>
          <div className="detail-row-icon" style={{ color: 'var(--text-muted)' }}><Clock size={15} /></div>
          <span className="detail-row-label">Time</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <input
              type="time"
              value={task.startTime ?? ''}
              onChange={(e) => save({ startTime: e.target.value || null })}
              style={{
                height: 24, fontSize: 11, background: 'var(--bg-button)',
                border: '1px solid var(--border)', borderRadius: 4,
                padding: '0 4px', color: 'var(--text-secondary)', outline: 'none',
                width: 76,
              }}
              title="Start time"
            />
            <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>–</span>
            <input
              type="time"
              value={task.endTime ?? ''}
              onChange={(e) => save({ endTime: e.target.value || null })}
              style={{
                height: 24, fontSize: 11, background: 'var(--bg-button)',
                border: '1px solid var(--border)', borderRadius: 4,
                padding: '0 4px', color: 'var(--text-secondary)', outline: 'none',
                width: 76,
              }}
              title="End time"
            />
          </div>
        </div>

        {/* Priority */}
        <div style={{ position: 'relative' }}>
          <div className="detail-row" onClick={() => { setPrioOpen((v) => !v); setCalOpen(false); setListOpen(false); setTagOpen(false); }}>
            <div className="detail-row-icon"><Flag size={15} color={priorityInfo.color} /></div>
            <span className="detail-row-label">Priority</span>
            <span className="detail-row-value" style={{ color: priorityInfo.color }}>
              {priorityInfo.label}
            </span>
          </div>
          {prioOpen && (
            <div className="sort-dropdown" style={{ right: 0, left: 'auto', minWidth: 140 }}>
              {PRIORITIES.map((p) => (
                <div key={p.id} className="priority-option"
                  onClick={() => { save({ priority: p.id }); setPrioOpen(false); }}>
                  <div className={`priority-dot ${p.id}`} />
                  {p.label}
                  {task.priority === p.id && <FaCheck size={11} style={{ marginLeft: 'auto' }} />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* List */}
        <div style={{ position: 'relative' }}>
          <div className="detail-row" onClick={() => { setListOpen((v) => !v); setCalOpen(false); setPrioOpen(false); setTagOpen(false); }}>
            <div className="detail-row-icon"><List size={15} /></div>
            <span className="detail-row-label">List</span>
            <span className="detail-row-value">{listName}</span>
          </div>
          {listOpen && (
            <div className="sort-dropdown" style={{ right: 0, left: 'auto', minWidth: 140 }}>
              <div className="sort-option" onClick={() => { save({ listId: 'inbox' }); setListOpen(false); }}>
                Inbox {task.listId === 'inbox' && <FaCheck size={11} style={{ marginLeft: 'auto' }} />}
              </div>
              {lists.map((l) => (
                <div key={l.id} className="sort-option"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                  onClick={() => { save({ listId: l.id }); setListOpen(false); }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: l.color }} />
                  {l.name}
                  {task.listId === l.id && <FaCheck size={11} style={{ marginLeft: 'auto' }} />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tags */}
        <div style={{ position: 'relative' }}>
          <div className="detail-row" onClick={() => { setTagOpen((v) => !v); setCalOpen(false); setPrioOpen(false); setListOpen(false); }}>
            <div className="detail-row-icon"><Tag size={15} /></div>
            <span className="detail-row-label">Tags</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'flex-end' }}>
              {task.tags.length > 0
                ? task.tags.map((t) => (
                    <span key={t} className="task-meta-pill">#{t}</span>
                  ))
                : <span className="detail-row-value">No tags</span>
              }
            </div>
          </div>
          {tagOpen && allTags.length > 0 && (
            <div className="sort-dropdown" style={{ right: 0, left: 'auto', minWidth: 140 }}>
              {allTags.map((t) => (
                <div key={t.id} className={`sort-option ${task.tags.includes(t.name) ? 'active' : ''}`}
                  onClick={() => toggleTag(t.name)}>
                  # {t.name} {task.tags.includes(t.name) && <FaCheck size={11} style={{ marginLeft: 'auto' }} />}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="detail-divider" />

        {/* Subtasks */}
        <div className="detail-section-title">
          Subtasks ({task.subtasks.filter((s) => s.done).length}/{task.subtasks.length})
        </div>
        {task.subtasks.map((sub) => (
          <div key={sub.id} className="subtask-item">
            <div
              className={`subtask-checkbox ${sub.done ? 'checked' : ''}`}
              onClick={() => toggleSubtask(sub.id)}
            >
              {sub.done && (
                <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                  <path d="M1 3.5l2.5 2.5 4.5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
            <span className={`subtask-title ${sub.done ? 'done' : ''}`}>{sub.title}</span>
            <button
              style={{ color: 'var(--text-muted)', display: 'flex', opacity: 0.5 }}
              onClick={() => deleteSubtask(sub.id)}
            >
              <X size={12} />
            </button>
          </div>
        ))}
        <div className="subtask-add-row">
          <input
            className="subtask-add-input"
            placeholder="Add subtask…"
            value={subtaskInput}
            onChange={(e) => setSubtaskInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addSubtask(); }}
          />
          <button
            className="quick-add-submit"
            style={{ height: 30, padding: '0 10px', fontSize: 12 }}
            onClick={addSubtask}
          >
            <Plus size={12} />
          </button>
        </div>

        <div className="detail-divider" />

        {/* Pomodoros */}
        <div className="detail-section-title">
          <Timer size={13} /> Pomodoros
        </div>
        <div className="pomo-counter-row">
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Estimated</span>
          <div className="pomo-counter">
            <button className="pomo-btn" onClick={() => save({ pomosEstimated: Math.max(0, task.pomosEstimated - 1) })}>−</button>
            <input
              type="number"
              className="pomo-value-input"
              value={task.pomosEstimated}
              min={0}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                if (!isNaN(v) && v >= 0) save({ pomosEstimated: v });
              }}
              title="Click to edit"
            />
            <button className="pomo-btn" onClick={() => save({ pomosEstimated: task.pomosEstimated + 1 })}>+</button>
          </div>
        </div>
        <div className="pomo-counter-row">
          <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <FaStopwatch size={11} /> Actual
          </span>
          <div className="pomo-counter">
            <button className="pomo-btn" onClick={() => save({ pomosActual: Math.max(0, task.pomosActual - 1) })}>−</button>
            <input
              type="number"
              className="pomo-value-input accent"
              value={task.pomosActual}
              min={0}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                if (!isNaN(v) && v >= 0) save({ pomosActual: v });
              }}
              title="Click to edit"
            />
            <button className="pomo-btn" onClick={() => save({ pomosActual: task.pomosActual + 1 })}>+</button>
          </div>
        </div>
      </div>
    </div>
  );
}
