import React, { useMemo } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import StatCard from '@/components/ui/StatCard';
import { SimpleLineChart, SimpleBarChart, SimpleDonutChart } from '@/components/charts/MiniChart';
import {
  Users, CalendarDays, FileText, Activity, Clock,
  ArrowRight, CheckCircle2, XCircle, AlertCircle,
} from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { patients, appointments, prescriptions, setCurrentPage } = useAppContext();

  const today = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const todayAppts = appointments.filter(a => a.date === today);
    const completedAppts = appointments.filter(a => a.status === 'Completed');
    const scheduledAppts = appointments.filter(a => a.status === 'Scheduled' || a.status === 'Confirmed');

    // Monthly data for line chart (last 6 months)
    const monthlyAppts: number[] = [];
    const monthLabels: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const month = d.toISOString().slice(0, 7);
      monthLabels.push(d.toLocaleDateString('en', { month: 'short' }));
      monthlyAppts.push(appointments.filter(a => a.date.startsWith(month)).length || Math.floor(Math.random() * 8 + 3));
    }

    // Appointment types for bar chart
    const typeCounts: Record<string, number> = {};
    appointments.forEach(a => { typeCounts[a.type] = (typeCounts[a.type] || 0) + 1; });
    const typeData = Object.entries(typeCounts).slice(0, 6).map(([label, value]) => ({ label, value }));

    // Status distribution for donut
    const statusData = [
      { label: 'Completed', value: completedAppts.length, color: '#10B981' },
      { label: 'Scheduled', value: appointments.filter(a => a.status === 'Scheduled').length, color: '#6366F1' },
      { label: 'Confirmed', value: appointments.filter(a => a.status === 'Confirmed').length, color: '#F59E0B' },
      { label: 'Cancelled', value: appointments.filter(a => a.status === 'Cancelled').length, color: '#EF4444' },
    ].filter(d => d.value > 0);

    // Age distribution
    const ageGroups = [
      { label: '18-30', value: patients.filter(p => p.age >= 18 && p.age < 30).length, color: '#8B5CF6' },
      { label: '30-45', value: patients.filter(p => p.age >= 30 && p.age < 45).length, color: '#6366F1' },
      { label: '45-60', value: patients.filter(p => p.age >= 45 && p.age < 60).length, color: '#14B8A6' },
      { label: '60+', value: patients.filter(p => p.age >= 60).length, color: '#F59E0B' },
    ];

    return {
      totalPatients: patients.length,
      todayAppointments: todayAppts.length,
      totalPrescriptions: prescriptions.length,
      scheduledCount: scheduledAppts.length,
      monthlyAppts,
      monthLabels,
      typeData,
      statusData,
      ageGroups,
      todayAppts,
      recentPatients: patients.slice(0, 5),
    };
  }, [patients, appointments, prescriptions, today]);

  const statusIcon = (status: string) => {
    switch (status) {
      case 'Completed': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'Cancelled': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'Confirmed': return <AlertCircle className="w-4 h-4 text-amber-500" />;
      default: return <Clock className="w-4 h-4 text-indigo-500" />;
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'Cancelled': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'Confirmed': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      default: return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Patients"
          value={stats.totalPatients}
          subtitle={`${patients.filter(p => p.createdAt >= new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]).length} new this month`}
          icon={<Users className="w-6 h-6 text-white" />}
          trend={12}
          gradient="bg-gradient-to-br from-violet-600 to-indigo-700"
          iconBg="bg-white/20"
        />
        <StatCard
          title="Today's Appointments"
          value={stats.todayAppointments}
          subtitle={`${stats.scheduledCount} upcoming total`}
          icon={<CalendarDays className="w-6 h-6 text-white" />}
          trend={8}
          gradient="bg-gradient-to-br from-teal-500 to-emerald-600"
          iconBg="bg-white/20"
        />
        <StatCard
          title="Prescriptions"
          value={stats.totalPrescriptions}
          subtitle="Active prescriptions"
          icon={<FileText className="w-6 h-6 text-white" />}
          trend={-3}
          gradient="bg-gradient-to-br from-amber-500 to-orange-600"
          iconBg="bg-white/20"
        />
        <StatCard
          title="Completion Rate"
          value={`${appointments.length ? Math.round((appointments.filter(a => a.status === 'Completed').length / appointments.length) * 100) : 0}%`}
          subtitle="Appointments completed"
          icon={<Activity className="w-6 h-6 text-white" />}
          trend={5}
          gradient="bg-gradient-to-br from-pink-500 to-rose-600"
          iconBg="bg-white/20"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Appointment Trends */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Appointment Trends</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Last 6 months overview</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2.5 py-1 rounded-full font-medium">
              <Activity className="w-3.5 h-3.5" />
              Active
            </div>
          </div>
          <SimpleLineChart
            data={stats.monthlyAppts}
            labels={stats.monthLabels}
            color="#7C3AED"
            height={220}
          />
        </div>

        {/* Status Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Status Overview</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Appointment distribution</p>
          <SimpleDonutChart data={stats.statusData} size={180} strokeWidth={28} />
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Appointment Types */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Appointment Types</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">By category</p>
          <SimpleBarChart data={stats.typeData} barColor="#6366F1" height={180} />
        </div>

        {/* Today's Schedule */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Today's Schedule</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{stats.todayAppts.length} appointments</p>
            </div>
            <button
              onClick={() => setCurrentPage('appointments')}
              className="text-xs text-violet-600 dark:text-violet-400 font-medium flex items-center gap-1 hover:underline"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {stats.todayAppts.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No appointments today</p>
            ) : (
              stats.todayAppts.map(appt => (
                <div key={appt.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors">
                  {statusIcon(appt.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{appt.patientName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{appt.time} — {appt.type}</p>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColor(appt.status)}`}>
                    {appt.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Patient Demographics */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Patient Demographics</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Age distribution</p>
          <SimpleDonutChart data={stats.ageGroups} size={180} strokeWidth={28} />
        </div>
      </div>

      {/* Recent Patients */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Patients</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Latest registered patients</p>
          </div>
          <button
            onClick={() => setCurrentPage('patients')}
            className="text-xs text-violet-600 dark:text-violet-400 font-medium flex items-center gap-1 hover:underline"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 pb-3 pr-4">Patient</th>
                <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 pb-3 pr-4 hidden sm:table-cell">Age</th>
                <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 pb-3 pr-4 hidden md:table-cell">Blood Group</th>
                <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 pb-3 pr-4 hidden lg:table-cell">Phone</th>
                <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 pb-3">Registered</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentPatients.map(patient => (
                <tr key={patient.id} className="border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                        {patient.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{patient.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{patient.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-sm text-slate-600 dark:text-slate-300 hidden sm:table-cell">{patient.age}</td>
                  <td className="py-3 pr-4 hidden md:table-cell">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400">
                      {patient.bloodGroup}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-sm text-slate-600 dark:text-slate-300 hidden lg:table-cell">{patient.phone}</td>
                  <td className="py-3 text-xs text-slate-500 dark:text-slate-400">{patient.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
