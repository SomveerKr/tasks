import React, { useState } from 'react';
import { useTaskStore, useUIStore, useSettingsStore, useListStore } from '../store';
import { filterTasks, sortTasks, getCompletedTasks, getViewLabel } from '../lib/utils';
import { SORT_OPTIONS } from '../lib/constants';
import QuickAddBar from '../components/tasks/QuickAddBar';
import TaskList from '../components/tasks/TaskList';
import TaskDetailPanel from '../components/tasks/TaskDetailPanel';
import StatsBar from '../components/tasks/StatsBar';
import { ArrowDownUp } from 'lucide-react';
import { FaCheck } from 'react-icons/fa';

export default function DashboardPage() {
  const { tasks } = useTaskStore();
  const { lists } = useListStore();
  const { currentView, currentTag, selectedTaskId, sortOrder, searchQuery, setSortOrder, selectTask } = useUIStore();
  const { settings } = useSettingsStore();
  const [sortOpen, setSortOpen] = useState(false);

  const filtered = filterTasks(tasks, currentView, searchQuery, currentTag);
  const sorted = sortTasks(filtered, sortOrder);
  const completed = getCompletedTasks(tasks, currentView);
  const viewLabel = currentTag ? `#${currentTag}` : getViewLabel(currentView, lists);
  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
      <div className="task-region">
        {/* Header */}
        <div className="task-region-header">
          <h1 className="task-region-title">{viewLabel}</h1>
          {sorted.length > 0 && (
            <span className="task-region-count">{sorted.length}</span>
          )}
          <div style={{ position: 'relative' }}>
            <button
              className="header-icon-btn"
              onClick={() => setSortOpen((v) => !v)}
              title="Sort"
            >
              <ArrowDownUp size={16} />
            </button>
            {sortOpen && (
              <div className="sort-dropdown" onClick={() => setSortOpen(false)}>
                {SORT_OPTIONS.map((opt) => (
                  <div
                    key={opt.id}
                    className={`sort-option ${sortOrder === opt.id ? 'active' : ''}`}
                    onClick={() => { setSortOrder(opt.id as any); setSortOpen(false); }}
                  >
                    {opt.label}
                    {sortOrder === opt.id && <FaCheck size={11} style={{ marginLeft: 'auto' }} />}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stats Bar */}
        {currentView !== 'completed' && (
          <StatsBar tasks={sorted} completedTasks={completed} view={currentView} />
        )}

        {/* Quick Add */}
        {currentView !== 'completed' && <QuickAddBar />}

        {/* Task List */}
        <TaskList
          tasks={sorted}
          completedTasks={settings.showCompleted ? completed : []}
          selectedTaskId={selectedTaskId}
          onSelectTask={selectTask}
        />
      </div>

      {/* Detail Panel */}
      {selectedTask && (
        <TaskDetailPanel task={selectedTask} onClose={() => selectTask(null)} />
      )}
    </div>
  );
}
