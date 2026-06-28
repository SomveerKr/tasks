import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  FaCheckCircle, FaStopwatch, FaFire, FaChartBar,
  FaCalendarAlt, FaFolder, FaBolt, FaPlusCircle, FaCalendarCheck,
} from 'react-icons/fa';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, CartesianGrid
} from 'recharts';
import { format, eachDayOfInterval, startOfYear, endOfYear, startOfWeek, eachWeekOfInterval, parseISO } from 'date-fns';
import { useTaskStore, useListStore, useSettingsStore, useUIStore } from '../store';
import { computeReportData, getPeriodLabel, getDateRange, getHeatmapLevel } from '../lib/reportEngine';
import { formatMinutes, timeAgo } from '../lib/utils';
import { ReportPeriod } from '../types/report.types';

const PERIOD_TABS: ReportPeriod[] = ['week', 'month', 'year'];

export default function ReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>('week');
  const [offset, setOffset] = useState(0);
  const { tasks } = useTaskStore();
  const { lists } = useListStore();
  const { settings } = useSettingsStore();
  const { closeReports, setView } = useUIStore();

  const data = useMemo(
    () => computeReportData(tasks, lists, period, offset, settings.pomo.focus),
    [tasks, lists, period, offset, settings.pomo.focus]
  );

  const isCurrentPeriod = offset === 0;

  const handleClose = () => {
    setView('today');
    closeReports();
  };

  return (
    <div className="reports-overlay">
      {/* Overlay top bar */}
      <div className="reports-overlay-bar">
        <div className="reports-overlay-brand">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="8" height="8" rx="2" fill="var(--accent)"/>
            <rect x="13" y="3" width="8" height="8" rx="2" fill="var(--accent)" opacity="0.6"/>
            <rect x="3" y="13" width="8" height="8" rx="2" fill="var(--accent)" opacity="0.6"/>
            <rect x="13" y="13" width="8" height="8" rx="2" fill="var(--accent)" opacity="0.3"/>
          </svg>
          <span className="reports-overlay-title">Reports</span>
        </div>

        <div className="reports-overlay-actions">
          <button className="reports-close-btn" onClick={handleClose} title="Close Reports">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="reports-overlay-content">
        <div className="reports-page">
          {/* Header */}
          <div className="reports-header">
            <h1 className="reports-title">Analytics Overview</h1>

            {/* Period toggle */}
            <div className="period-toggle">
              {PERIOD_TABS.map((p) => (
                <button
                  key={p}
                  className={`period-tab ${period === p ? 'active' : ''}`}
                  onClick={() => { setPeriod(p); setOffset(0); }}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>

            {/* Date navigation */}
            <div className="reports-nav">
              <button className="reports-nav-btn" onClick={() => setOffset((v) => v - 1)}>
                <ChevronLeft size={16} />
              </button>
              <span className="reports-period-label">{getPeriodLabel(period, offset)}</span>
              <button className="reports-nav-btn" onClick={() => setOffset((v) => v + 1)} disabled={isCurrentPeriod}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="reports-body">
            {/* Summary Cards */}
            <div className="summary-cards">
              <SummaryCard
                icon={<FaCheckCircle size={20} />}
                iconBg="#34C75922"
                value={data.summary.totalCompleted}
                label="Tasks Completed"
                change={data.summary.avgTasksPerDay}
                changeLabel={`avg ${data.summary.avgTasksPerDay}/day`}
              />
              <SummaryCard
                icon={<FaStopwatch size={20} />}
                iconBg="#FD555322"
                value={formatMinutes(data.summary.totalFocusMinutes)}
                label="Focus Time"
                change={data.summary.avgFocusMinutesPerDay}
                changeLabel={`avg ${formatMinutes(data.summary.avgFocusMinutesPerDay)}/day`}
              />
              <SummaryCard
                icon={<FaFire size={20} />}
                iconBg="#FF950022"
                value={data.summary.currentStreak}
                label="Day Streak"
                changeLabel={`best: ${data.summary.longestStreak} days`}
              />
              <SummaryCard
                icon={<FaChartBar size={20} />}
                iconBg="#0091FF22"
                value={`${data.summary.completionRate}%`}
                label="Completion Rate"
                changeLabel="of tasks created"
              />
            </div>

            {/* Heatmap (only for year) */}
            {period === 'year' && <YearHeatmap tasks={tasks} />}

            {/* Daily bar chart */}
            {data.days.length > 0 && (
              <div className="report-section">
                <div className="report-section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <FaCalendarAlt size={12} /> Daily Task Completion
                </div>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={data.days.map((d) => ({
                    name: format(parseISO(d.date), period === 'year' ? 'MMM' : period === 'month' ? 'd' : 'EEE'),
                    completed: d.tasksCompleted,
                    created: d.tasksCreated,
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--split)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={24} />
                    <Tooltip
                      contentStyle={{ background: 'var(--bg-popup)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                      labelStyle={{ color: 'var(--text-primary)' }}
                    />
                    <Bar dataKey="completed" name="Completed" fill="var(--accent)" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="created" name="Created" fill="var(--bg-button)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Focus time area chart */}
            {data.summary.totalFocusMinutes > 0 && (
              <div className="report-section">
                <div className="report-section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <FaStopwatch size={12} /> Focus Time
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={data.days.map((d) => ({
                    name: format(parseISO(d.date), period === 'month' ? 'd' : 'EEE'),
                    minutes: d.focusMinutes,
                  }))}>
                    <defs>
                      <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--split)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={28} />
                    <Tooltip
                      formatter={(v) => [`${v ?? 0}m`, 'Focus']}
                      contentStyle={{ background: 'var(--bg-popup)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                    />
                    <Area type="monotone" dataKey="minutes" stroke="var(--accent)" strokeWidth={2} fill="url(#focusGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="reports-two-col">
              {/* Project breakdown */}
              {data.byList.length > 0 && (
                <div className="report-section">
                  <div className="report-section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FaFolder size={12} /> By List</div>
                  {data.byList.map((item) => {
                    const max = data.byList[0].count;
                    const pct = max > 0 ? (item.count / max) * 100 : 0;
                    return (
                      <div key={item.listId} className="breakdown-item">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 90 }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                          <span className="breakdown-label">{item.listName}</span>
                        </div>
                        <div className="breakdown-bar-wrap">
                          <div className="breakdown-bar" style={{ width: `${pct}%`, background: item.color }} />
                        </div>
                        <span className="breakdown-count">{item.count}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Activity feed */}
              {data.recentActivity.length > 0 && (
                <div className="report-section">
                  <div className="report-section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FaBolt size={12} /> Recent Activity</div>
                  <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                    {data.recentActivity.map((item) => (
                      <div key={item.id} className="activity-item">
                          <div className={`activity-icon ${item.type}`}>
                            {item.type === 'completed' ? <FaCheckCircle size={13} /> : <FaPlusCircle size={13} />}
                          </div>
                        <div className="activity-body">
                          <div className="activity-task-title">{item.taskTitle}</div>
                          <div className="activity-meta">{item.listName}</div>
                        </div>
                        <div className="activity-time">{timeAgo(item.timestamp)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Empty state */}
            {data.summary.totalCompleted === 0 && data.summary.totalFocusMinutes === 0 && (
              <div className="empty-state" style={{ minHeight: 300 }}>
                <FaChartBar size={56} style={{ opacity: 0.2 }} />
                <p className="empty-state-text">No data for this period</p>
                <p className="empty-state-sub">Complete some tasks to see your analytics</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Summary Card ──────────────────────────────────────────────
interface SummaryCardProps {
  icon: React.ReactNode;
  iconBg: string;
  value: string | number;
  label: string;
  change?: number;
  changeLabel?: string;
}

function SummaryCard({ icon, iconBg, value, label, change, changeLabel }: SummaryCardProps) {
  return (
    <div className="summary-card">
      <div className="summary-card-icon" style={{ background: iconBg }}>
        {icon}
      </div>
      <div className="summary-card-value">{value}</div>
      <div className="summary-card-label">{label}</div>
      {changeLabel && (
        <div className="summary-card-change">
          <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{changeLabel}</span>
        </div>
      )}
    </div>
  );
}

// ── Year Heatmap ──────────────────────────────────────────────
function YearHeatmap({ tasks }: { tasks: any[] }) {
  const completedMap = useMemo(() => {
    const map = new Map<string, number>();
    tasks.filter((t) => t.completed && t.completedAt).forEach((t) => {
      const d = format(new Date(t.completedAt), 'yyyy-MM-dd');
      map.set(d, (map.get(d) ?? 0) + 1);
    });
    return map;
  }, [tasks]);

  const today = new Date();
  const yearStart = startOfYear(today);
  const yearEnd = endOfYear(today);
  const weeks = eachWeekOfInterval({ start: yearStart, end: yearEnd }, { weekStartsOn: 1 });
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div className="report-section">
      <div className="report-section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FaCalendarCheck size={13} /> Activity Heatmap</div>
      <div className="heatmap-wrap">
        <div style={{ display: 'flex', gap: 3, overflowX: 'auto', paddingBottom: 8 }}>
          {weeks.map((weekStart, wi) => {
            const days = eachDayOfInterval({
              start: weekStart,
              end: new Date(Math.min(
                new Date(weekStart.getTime() + 6 * 86400000).getTime(),
                yearEnd.getTime()
              ))
            });
            return (
              <div key={wi} className="heatmap-col">
                {days.map((day) => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const count = completedMap.get(dateStr) ?? 0;
                  const level = getHeatmapLevel(count);
                  return (
                    <div
                      key={dateStr}
                      className={`heatmap-cell ${level}`}
                      title={`${dateStr}: ${count} task${count !== 1 ? 's' : ''} completed`}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Less</span>
          {['', 'l1', 'l2', 'l3', 'l4', 'l5'].map((l, i) => (
            <div key={i} className={`heatmap-cell ${l}`} style={{ flexShrink: 0 }} />
          ))}
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>More</span>
        </div>
      </div>
    </div>
  );
}
