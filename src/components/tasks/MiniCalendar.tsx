import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval,
         addMonths, subMonths, isToday, isSameMonth, addDays } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { todayStr, tomorrowStr } from '../../lib/utils';

interface Props {
  value: string | null;
  onChange: (date: string | null) => void;
  onClose: () => void;
}

export default function MiniCalendar({ value, onChange, onClose }: Props) {
  const [viewDate, setViewDate] = useState(value ? new Date(value + 'T00:00:00') : new Date());

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(viewDate), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(viewDate), { weekStartsOn: 1 }),
  });

  const today = todayStr();
  const tomorrow = tomorrowStr();
  const nextWeek = format(addDays(new Date(), 7), 'yyyy-MM-dd');

  const select = (dateStr: string | null) => {
    onChange(dateStr);
  };

  return (
    <div className="mini-calendar" style={{ position: 'relative' }}>
      {/* Quick opts */}
      <div className="cal-quick-opts" style={{ paddingTop: 0, borderTop: 'none', marginTop: 0, marginBottom: 8 }}>
        <button className="cal-quick-opt" onClick={() => select(today)}>Today</button>
        <button className="cal-quick-opt" onClick={() => select(tomorrow)}>Tomorrow</button>
        <button className="cal-quick-opt" onClick={() => select(nextWeek)}>Next week</button>
        {value && <button className="cal-quick-opt" onClick={() => select(null)} style={{ color: 'var(--accent)' }}>Clear</button>}
      </div>

      {/* Month nav */}
      <div className="cal-header">
        <button className="cal-nav-btn" onClick={() => setViewDate(subMonths(viewDate, 1))}>
          <ChevronLeft size={14} />
        </button>
        <span className="cal-month-label">{format(viewDate, 'MMMM yyyy')}</span>
        <button className="cal-nav-btn" onClick={() => setViewDate(addMonths(viewDate, 1))}>
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Day headers */}
      <div className="cal-grid">
        {['M','T','W','T','F','S','S'].map((d, i) => (
          <div key={i} className="cal-day-header">{d}</div>
        ))}
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const inMonth = isSameMonth(day, viewDate);
          const todayDay = isToday(day);
          const selected = dateStr === value;
          const past = dateStr < today && !todayDay;
          return (
            <div
              key={dateStr}
              className={`cal-day ${todayDay ? 'today' : ''} ${selected ? 'selected' : ''} ${!inMonth ? 'other-month' : ''} ${past ? 'past' : ''}`}
              onClick={() => inMonth && select(dateStr)}
            >
              {format(day, 'd')}
            </div>
          );
        })}
      </div>
    </div>
  );
}
