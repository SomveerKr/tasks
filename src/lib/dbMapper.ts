/**
 * Utility to convert between camelCase (frontend) and snake_case (Supabase DB).
 * Only maps known fields — unknown keys pass through unchanged.
 */

const camelToSnakeMap: Record<string, string> = {
  listId: 'list_id',
  dueDate: 'due_date',
  startTime: 'start_time',
  endTime: 'end_time',
  completedAt: 'completed_at',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  pomosEstimated: 'pomos_estimated',
  pomosActual: 'pomos_actual',
  userId: 'user_id',
  darkMode: 'dark_mode',
  accentColor: 'accent_color',
  defaultList: 'default_list',
  showCompleted: 'show_completed',
  weekStart: 'week_start',
  pomoFocus: 'pomo_focus',
  pomoShort: 'pomo_short',
  pomoLong: 'pomo_long',
  pomoSessions: 'pomo_sessions',
  alarmSound: 'alarm_sound',
  alarmVolume: 'alarm_volume',
  bgmId: 'bgm_id',
  bgmVolume: 'bgm_volume',
  taskCompleteSound: 'task_complete_sound',
};

const snakeToCamelMap: Record<string, string> = Object.fromEntries(
  Object.entries(camelToSnakeMap).map(([k, v]) => [v, k])
);

/** Convert a camelCase keyed object to snake_case for Supabase insert/update */
export function toSnakeCase<T extends Record<string, unknown>>(
  obj: T
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    result[camelToSnakeMap[key] ?? key] = value;
  }
  return result;
}

/** Convert a snake_case keyed DB row to camelCase for the frontend */
export function toCamelCase<T extends Record<string, unknown>>(
  obj: T
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    result[snakeToCamelMap[key] ?? key] = value;
  }
  return result;
}

/** Convert an array of DB rows to camelCase */
export function rowsToCamel<T extends Record<string, unknown>>(
  rows: T[]
): Record<string, unknown>[] {
  return rows.map(toCamelCase);
}
