import React from 'react';
import { Task } from '../../types/task.types';
import { useSettingsStore } from '../../store';

interface StatCellProps {
  value: number | string;
  label: string;
  isTime?: boolean;
  accent?: boolean;
}

function StatCell({ value, label, isTime = false, accent = true }: StatCellProps) {
  return (
    <div className="stats-bar-cell">
      <div className={`stats-bar-value ${accent ? 'accent' : ''}`}>
        {isTime ? (
          <>
            {value}
            <sub className="stats-bar-unit">m</sub>
          </>
        ) : (
          value
        )}
      </div>
      <div className="stats-bar-label">{label}</div>
    </div>
  );
}

interface Props {
  /** All tasks currently visible in this view (non-completed, after filtering) */
  tasks: Task[];
  /** Completed tasks relevant to this view */
  completedTasks: Task[];
  /** Current view key – controls which stats to show */
  view: string;
}

export default function StatsBar({ tasks, completedTasks, view }: Props) {
  const { settings } = useSettingsStore();
  const pomoDurationMins = settings.pomo.focus; // e.g. 25

  // Estimated time = sum of pomosEstimated * focus duration (only non-completed)
  const estimatedMins = tasks.reduce((acc, t) => acc + t.pomosEstimated * pomoDurationMins, 0);

  // Elapsed time = sum of pomosActual * focus duration (only non-completed tasks in view)
  const elapsedMins = tasks.reduce((acc, t) => acc + t.pomosActual * pomoDurationMins, 0);

  // Tasks to be completed = number of non-completed tasks
  const toBeDone = tasks.length;

  // Completed tasks count
  const completedCount = completedTasks.length;

  // For tomorrow/upcoming show compact stats; all other views show full stats
  // For custom lists (list IDs) we always show full; for tomorrow/upcoming/inbox show compact
  const isCompact = view === 'tomorrow' || view === 'upcoming';

  return (
    <div className={`stats-bar ${isCompact ? 'stats-bar-compact' : ''}`}>
      <StatCell value={estimatedMins} label="Estimated Time" isTime />
      <div className="stats-bar-divider" />
      <StatCell value={toBeDone} label="Tasks to be Completed" />
      {!isCompact && (
        <>
          <div className="stats-bar-divider" />
          <StatCell value={elapsedMins} label="Elapsed Time" isTime />
          <div className="stats-bar-divider" />
          <StatCell value={completedCount} label="Completed Tasks" />
        </>
      )}
    </div>
  );
}
