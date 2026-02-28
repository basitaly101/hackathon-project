import React, { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { useIsMobile } from '@/hooks/use-mobile';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import DashboardPage from '@/components/pages/DashboardPage';
import PatientsPage from '@/components/pages/PatientsPage';
import AppointmentsPage from '@/components/pages/AppointmentsPage';
import PrescriptionsPage from '@/components/pages/PrescriptionsPage';
import AnalyticsPage from '@/components/pages/AnalyticsPage';
import SettingsPage from '@/components/pages/SettingsPage';
import { SkeletonCard, SkeletonTable } from '@/components/ui/SkeletonLoader';

const AppLayout: React.FC = () => {
  const { currentPage, loading, settings } = useAppContext();
  const isMobile = useIsMobile();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    if (loading) {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
          </div>
          <SkeletonTable rows={6} />
        </div>
      );
    }

    switch (currentPage) {
      case 'dashboard': return <DashboardPage />;
      case 'patients': return <PatientsPage />;
      case 'appointments': return <AppointmentsPage />;
      case 'prescriptions': return <PrescriptionsPage />;
      case 'analytics': return <AnalyticsPage />;
      case 'settings': return <SettingsPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">

      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(prev => !prev)}
        isMobile={!!isMobile}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          {renderPage()}
        </main>

        {/* Footer */}
        <footer className="px-4 md:px-6 py-4 border-t border-slate-200 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {settings.clinicName} — Powered by MedVault AI
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              All data stored locally in your browser. No server required.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AppLayout;
