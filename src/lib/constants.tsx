import React from 'react';
import {
  FaVolumeMute, FaCloudRain, FaWater, FaFire, FaLeaf,
  FaBug, FaWind, FaCoffee, FaBook, FaGraduationCap,
  FaMusic, FaClock, FaHourglass, FaBroadcastTower,
} from 'react-icons/fa';
import { Priority } from '../types/task.types';

// ── Priority options (used in QuickAddBar + TaskDetailPanel) ──
export const PRIORITIES: { id: Priority; label: string; color: string }[] = [
  { id: 'high', label: 'High', color: 'var(--priority-high)' },
  { id: 'medium', label: 'Medium', color: 'var(--priority-medium)' },
  { id: 'low', label: 'Low', color: 'var(--priority-low)' },
  { id: 'none', label: 'None', color: 'var(--priority-none)' },
];

// ── BGM icon mapping (used in WnPanel + SettingsModal) ────────
export const BGM_ICON_MAP: Record<string, React.ReactNode> = {
  mute:       <FaVolumeMute size={16} />,
  rain:       <FaCloudRain size={16} />,
  ocean:      <FaWater size={16} />,
  stream:     <FaWater size={16} />,
  fire:       <FaFire size={16} />,
  wilderness: <FaLeaf size={16} />,
  frogs:      <FaBug size={16} />,
  wind:       <FaWind size={16} />,
  crickets:   <FaBroadcastTower size={16} />,
  coffee:     <FaCoffee size={16} />,
  library:    <FaBook size={16} />,
  classroom:  <FaGraduationCap size={16} />,
  brownnoise: <FaMusic size={16} />,
  ticking:    <FaClock size={16} />,
  countdown:  <FaHourglass size={16} />,
  metronome:  <FaMusic size={16} />,
};

// ── Accent color swatches (used in SettingsModal) ─────────────
export const ACCENT_COLORS = [
  '#FD5553', '#FF9500', '#FFCC00', '#34C759',
  '#0091FF', '#5856D6', '#FF2D55', '#AF52DE',
];

// ── Sort options (used in DashboardPage) ──────────────────────
export const SORT_OPTIONS = [
  { id: 'manual', label: 'Manual' },
  { id: 'priority', label: 'Priority' },
  { id: 'date', label: 'Due Date' },
  { id: 'title', label: 'Title' },
  { id: 'created', label: 'Date Created' },
] as const;
