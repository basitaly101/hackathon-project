import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import {
  LayoutDashboard, Users, CalendarDays, FileText, BarChart3,
  Settings, ChevronLeft, ChevronRight, Stethoscope, X,
} from 'lucide-react';

const navItems = [
  { key: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
  { key: 'patients' as const, label: 'Patients', icon: Users },
  { key: 'appointments' as const, label: 'Appointments', icon: CalendarDays },
  { key: 'prescriptions' as const, label: 'Prescriptions', icon: FileText },
  { key: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
  { key: 'settings' as const, label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  isMobile: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle, isMobile, mobileOpen, onMobileClose }) => {
  const { currentPage, setCurrentPage } = useAppContext();

  const handleNav = (key: typeof navItems[number]['key']) => {
    setCurrentPage(key);
    if (isMobile) onMobileClose();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 text-white">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-700/50 ${collapsed && !isMobile ? 'justify-center' : ''}`}>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-violet-500/25">
          <Stethoscope className="w-5 h-5 text-white" />
        </div>
        {(!collapsed || isMobile) && (
          <div className="overflow-hidden">
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-violet-300 to-indigo-300 bg-clip-text text-transparent">
              MedVault
            </h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">AI Clinic</p>
          </div>
        )}
        {isMobile && (
          <button onClick={onMobileClose} className="ml-auto p-1.5 rounded-lg hover:bg-slate-700/50 transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const isActive = currentPage === item.key;
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => handleNav(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                ${isActive
                  ? 'bg-gradient-to-r from-violet-600/90 to-indigo-600/90 text-white shadow-lg shadow-violet-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/40'
                }
                ${collapsed && !isMobile ? 'justify-center px-2' : ''}
              `}
              title={collapsed && !isMobile ? item.label : undefined}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${isActive ? '' : 'group-hover:scale-110'}`} />
              {(!collapsed || isMobile) && (
                <span className="text-sm font-medium truncate">{item.label}</span>
              )}
              {isActive && (!collapsed || isMobile) && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/80" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle (desktop only) */}
      {!isMobile && (
        <div className="p-3 border-t border-slate-700/50">
          <button
            onClick={onToggle}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/40 transition-all duration-200"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {!collapsed && <span className="text-xs font-medium">Collapse</span>}
          </button>
        </div>
      )}
    </div>
  );

  // Mobile overlay
  if (isMobile) {
    return (
      <>
        {mobileOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onMobileClose} />
        )}
        <aside
          className={`fixed top-0 left-0 h-full w-72 z-50 transition-transform duration-300 ease-in-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent}
        </aside>
      </>
    );
  }

  // Desktop sidebar
  return (
    <aside
      className={`hidden md:flex flex-col h-screen sticky top-0 transition-all duration-300 ease-in-out ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      {sidebarContent}
    </aside>
  );
};

export default Sidebar;
