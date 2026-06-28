import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Timer, BarChart2, Settings, Moon, Sun, Search, X, LogOut, User, Menu } from 'lucide-react';
import { useUIStore, useAuthStore, useSettingsStore } from '../store';

export default function Header() {
  const { togglePomo, openSettings, openReports, searchQuery, setSearch, toggleSidebar } = useUIStore();
  const { user, logout } = useAuthStore();
  const { settings, setDarkMode } = useSettingsStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initials = user?.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? 'U';

  return (
    <header className="app-header">
      {/* Mobile hamburger */}
      <button
        className="header-icon-btn mobile-menu-btn"
        onClick={toggleSidebar}
        title="Toggle sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Logo */}
      <Link to="/" className="header-logo">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="8" height="8" rx="2" fill="var(--accent)"/>
          <rect x="13" y="3" width="8" height="8" rx="2" fill="var(--accent)" opacity="0.6"/>
          <rect x="3" y="13" width="8" height="8" rx="2" fill="var(--accent)" opacity="0.6"/>
          <rect x="13" y="13" width="8" height="8" rx="2" fill="var(--accent)" opacity="0.3"/>
        </svg>
        <span className="header-logo-text">Tasks</span>
      </Link>

      {/* Search */}
      <div className="header-search-wrap" style={{ flex: 1, maxWidth: 320 }}>
        <Search size={14} color="var(--text-muted)" />
        <input
          className="header-search-input"
          placeholder="Search tasks…"
          value={searchQuery}
          onChange={(e) => setSearch(e.target.value)}
        />
        {searchQuery && (
          <button onClick={() => setSearch('')} style={{ color: 'var(--text-muted)', display: 'flex' }}>
            <X size={14} />
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="header-actions">
        <button
          className="header-icon-btn"
          onClick={() => togglePomo()}
          title="Pomodoro Timer"
        >
          <Timer size={18} />
        </button>

        <button
          className="header-icon-btn"
          onClick={openReports}
          title="Reports"
        >
          <BarChart2 size={18} />
        </button>

        <button
          className="header-icon-btn"
          onClick={() => setDarkMode(!settings.darkMode)}
          title="Toggle dark mode"
        >
          {settings.darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className="header-icon-btn" onClick={openSettings} title="Settings">
          <Settings size={18} />
        </button>

        {/* User avatar */}
        <div ref={userMenuRef} style={{ position: 'relative' }}>
          <div
            className="user-avatar"
            onClick={() => setUserMenuOpen((v) => !v)}
            title={user?.name}
          >
            {initials}
          </div>
          {userMenuOpen && (
            <div className="user-dropdown">
              <div className="user-dropdown-profile">
                <div className="user-dropdown-name">{user?.name}</div>
                <div className="user-dropdown-email">{user?.email}</div>
              </div>
              <div className="user-dropdown-item">
                <User size={14} /> Account settings
              </div>
              <div
                className="user-dropdown-item danger"
                onClick={async () => { await logout(); navigate('/auth/login'); }}
              >
                <LogOut size={14} /> Sign out
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
