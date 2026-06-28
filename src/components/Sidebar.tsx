import React, { useState } from 'react';
import { Inbox, Calendar, Sunrise, CalendarDays, LayoutList, CheckCheck, Plus, Tag, CalendarRange } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUIStore, useListStore, useTagStore, useTaskStore } from '../store';
import { filterTasks } from '../lib/utils';
import NewListModal from './modals/NewListModal';
import NewTagModal from './modals/NewTagModal';

const SMART_LISTS = [
  { id: 'today',     label: 'Today',        icon: <Calendar size={17} color="#0091FF" />, countId: 'today' },
  { id: 'tomorrow',  label: 'Tomorrow',     icon: <Sunrise size={17} color="#FF9500" />, countId: 'tomorrow' },
  { id: 'upcoming',  label: 'Next 7 Days',  icon: <CalendarDays size={17} color="#34C759" />, countId: 'upcoming' },
  { id: 'calendar',  label: 'Calendar',     icon: <CalendarRange size={17} color="#AF52DE" />, countId: null },
  { id: 'all',       label: 'All Tasks',    icon: <LayoutList size={17} color="#5856D6" />, countId: 'all' },
  { id: 'inbox',     label: 'Inbox',        icon: <Inbox size={17} color="#FD5553" />, countId: 'inbox' },
  { id: 'completed', label: 'Completed',    icon: <CheckCheck size={17} color="#aeaeae" />, countId: null },
];

export default function Sidebar() {
  const { currentView, currentTag, setView, setTag, sidebarOpen, closeSidebar } = useUIStore();
  const { lists } = useListStore();
  const { tags } = useTagStore();
  const { tasks } = useTaskStore();
  const [newListOpen, setNewListOpen] = useState(false);
  const [newTagOpen, setNewTagOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isCalendar = location.pathname.startsWith('/calendar');

  const getCount = (view: string) => {
    const filtered = filterTasks(tasks, view, '', null);
    return filtered.length;
  };

  const handleItemClick = (itemId: string) => {
    if (itemId === 'calendar') {
      setView('calendar');
      navigate('/calendar');
    } else {
      setView(itemId);
      navigate('/');
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={closeSidebar} />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-inner">
          {/* Smart Lists */}
          <div className="sidebar-section">
            <ul className="project-list">
              {SMART_LISTS.map((item) => {
                const count = item.countId ? getCount(item.id) : null;
                const isActive = item.id === 'calendar'
                  ? isCalendar
                  : currentView === item.id && !currentTag && !isCalendar;
                return (
                  <li
                    key={item.id}
                    className={`project-item ${isActive ? 'active' : ''}`}
                    onClick={() => handleItemClick(item.id)}
                  >
                    <div className="project-item-icon">{item.icon}</div>
                    <span className="project-name">{item.label}</span>
                    {count !== null && count > 0 && (
                      <span className="project-count">{count}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="sidebar-divider" />


          {/* Custom Lists */}
          <div className="sidebar-section">
            <div className="sidebar-section-header">
              <span className="sidebar-section-title">Lists</span>
              <button className="sidebar-add-btn" onClick={() => setNewListOpen(true)} title="New List">
                <Plus size={14} />
              </button>
            </div>
            <ul className="project-list">
              {lists.map((list) => {
                const count = filterTasks(tasks, list.id, '', null).length;
                return (
                  <li
                    key={list.id}
                    className={`project-item ${currentView === list.id && !currentTag ? 'active' : ''}`}
                    onClick={() => setView(list.id)}
                  >
                    <div className="project-item-icon">
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: list.color }} />
                    </div>
                    <span className="project-name">{list.name}</span>
                    {count > 0 && <span className="project-count">{count}</span>}
                  </li>
                );
              })}
            </ul>
          </div>

          {tags.length > 0 && (
            <>
              <div className="sidebar-divider" />
              <div className="sidebar-section">
                <div className="sidebar-section-header">
                  <span className="sidebar-section-title">Tags</span>
                  <button className="sidebar-add-btn" onClick={() => setNewTagOpen(true)} title="New Tag">
                    <Plus size={14} />
                  </button>
                </div>
                <div className="tags-container">
                  {tags.map((tag) => (
                    <div
                      key={tag.id}
                      className={`tag-chip ${currentTag === tag.name ? 'active' : ''}`}
                      onClick={() => setTag(currentTag === tag.name ? null : tag.name)}
                    >
                      <Tag size={10} />
                      {tag.name}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="sidebar-bottom">
          <button className="sidebar-bottom-btn" onClick={() => setNewListOpen(true)}>
            <Plus size={14} /> New List
          </button>
          <button className="sidebar-bottom-btn" onClick={() => setNewTagOpen(true)}>
            <Tag size={14} /> New Tag
          </button>
        </div>
      </aside>

      {newListOpen && <NewListModal onClose={() => setNewListOpen(false)} />}
      {newTagOpen && <NewTagModal onClose={() => setNewTagOpen(false)} />}
    </>
  );
}
