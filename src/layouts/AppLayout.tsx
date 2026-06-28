import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import PomoPanel from '../components/pomo/PomoPanel';
import WnPanel from '../components/pomo/WnPanel';
import SettingsModal from '../components/settings/SettingsModal';
import ReportsOverlay from '../pages/ReportsPage';
import { useUIStore } from '../store';

export default function AppLayout() {
  const { pomoOpen, settingsOpen, reportsOpen } = useUIStore();

  return (
    <div className="app-shell">
      <Header />
      <div className="app-body">
        <Sidebar />
        <Outlet />
      </div>
      {pomoOpen && <PomoPanel />}
      {settingsOpen && <SettingsModal />}
      {reportsOpen && <ReportsOverlay />}
      <WnPanel />
    </div>
  );
}
