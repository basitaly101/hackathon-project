import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import GlobalSearch from '@/components/GlobalSearch';
import { Menu, Moon, Sun, Bell, BellDot } from 'lucide-react';

interface HeaderProps {
  onMobileMenuOpen: () => void;
}

const pageTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  patients: 'Patient Management',
  appointments: 'Appointments',
  prescriptions: 'Prescriptions',
  analytics: 'Analytics',
  settings: 'Settings',
};

const pageDescriptions: Record<string, string> = {
  dashboard: 'Welcome back! Here\'s your clinic overview.',
  patients: 'Manage your patient records and medical histories.',
  appointments: 'Schedule and track all appointments.',
  prescriptions: 'Create and manage prescriptions.',
  analytics: 'Insights and trends from your clinic data.',
  settings: 'Configure your clinic preferences.',
};

const Header: React.FC<HeaderProps> = ({ onMobileMenuOpen }) => {
  const { currentPage, settings, toggleDarkMode } = useAppContext();

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-700/50">
      <div className="flex items-center justify-between px-4 md:px-6 py-3">
        {/* Left: mobile menu + title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMobileMenuOpen}
            className="md:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Menu className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white">
              {pageTitles[currentPage] || 'Dashboard'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              {pageDescriptions[currentPage]}
            </p>
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          {/* Global Search */}
          <div className="hidden lg:block">
            <GlobalSearch />
          </div>

          {/* Notifications */}
          <button className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative">
            {settings.notificationsEnabled ? (
              <BellDot className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            ) : (
              <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            )}
            {settings.notificationsEnabled && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-violet-500 rounded-full" />
            )}
          </button>

          {/* Dark mode toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={settings.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {settings.darkMode ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-slate-600" />
            )}
          </button>

          {/* Avatar */}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-violet-500/20 cursor-pointer">
            {settings.doctorName.split(' ').filter((_,i) => i > 0).map(n => n[0]).join('').slice(0,2) || 'AM'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
