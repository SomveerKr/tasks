import React from 'react';
import { Task } from '../../types/task.types';
import { useTaskStore, usePomoStore, useSettingsStore } from '../../store';
import { formatDate, isOverdue, isTodayStr } from '../../lib/utils';
import { SoundEngine } from '../../lib/soundEngine';
import { Timer, Tag } from 'lucide-react';
import { showToast } from '../shared/Toast';
import { FaCalendarAlt, FaCheckSquare, FaStopwatch, FaStickyNote } from 'react-icons/fa';

interface Props { task: Task; }

export default function TaskItem({ task }: Props) {
  const { toggleTask } = useTaskStore();
  const { setTask } = usePomoStore();

  const handleCheck = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!task.completed) {
      // Play sound FIRST (while still in user-gesture context) then toggle
      await SoundEngine.onTaskComplete();
      showToast('Task completed!', 'success');
    }
    toggleTask(task.id);
  };

  const handlePomoStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTask(task.id);
    showToast(`Pomodoro set: ${task.title.slice(0, 30)}`, 'info');
  };

  const overdue = isOverdue(task.dueDate);
  const todayTask = isTodayStr(task.dueDate);

  let cbClass = 'task-checkbox';
  if (task.completed) cbClass += ' checked';
  else if (task.priority !== 'none') cbClass += ` priority-${task.priority}`;

  return (
    <>
      {/* Checkbox */}
      <div className={cbClass} onClick={handleCheck}>
        {task.completed && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>

      {/* Body */}
      <div className="task-body">
        <div className={`task-title ${task.completed ? 'completed' : ''}`}>
          {task.title}
        </div>
        <div className="task-meta">
          {task.dueDate && (
            <span className={`task-meta-pill ${overdue ? 'overdue' : todayTask ? 'today' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <FaCalendarAlt size={9} /> {formatDate(task.dueDate)}
            </span>
          )}
          {task.subtasks.length > 0 && (
            <span className="task-meta-pill" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <FaCheckSquare size={9} /> {task.subtasks.filter((s) => s.done).length}/{task.subtasks.length}
            </span>
          )}
          {task.tags.map((tag) => (
            <span key={tag} className="task-meta-pill">
              <Tag size={9} /> {tag}
            </span>
          ))}
          {(task.pomosEstimated > 0 || task.pomosActual > 0) && (
            <span className="task-meta-pill pomo" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <FaStopwatch size={9} /> {task.pomosActual}/{task.pomosEstimated}
            </span>
          )}
          {task.note && (
            <span className="task-meta-pill" title={task.note} style={{ display: 'flex', alignItems: 'center', gap: 3 }}><FaStickyNote size={9} /></span>
          )}
        </div>
      </div>

      {/* Pomo start button */}
      {!task.completed && (
        <button
          className="header-icon-btn"
          style={{ opacity: 0.4, width: 28, height: 28 }}
          onClick={handlePomoStart}
          title="Start Pomodoro for this task"
        >
          <Timer size={13} />
        </button>
      )}
    </>
  );
}
