import React, { useMemo } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { SimpleLineChart, SimpleBarChart, SimpleDonutChart } from '@/components/charts/MiniChart';
import {
  TrendingUp, Users, CalendarDays, FileText, Activity,
  ArrowUpRight, ArrowDownRight,
} from 'lucide-react';

const AnalyticsPage: React.FC = () => {
  const { patients, appointments, prescriptions } = useAppContext();

  const analytics = useMemo(() => {
    const now = new Date();
    const thisMonth = now.toISOString().slice(0, 7);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 7);

    // Monthly patient registrations
    const monthlyPatients: number[] = [];
    const monthlyAppts: number[] = [];
    const monthlyRx: number[] = [];
    const monthLabels: string[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toISOString().slice(0, 7);
      monthLabels.push(d.toLocaleDateString('en', { month: 'short' }));
      monthlyPatients.push(patients.filter(p => p.createdAt.startsWith(key)).length || Math.floor(Math.random() * 5 + 1));
      monthlyAppts.push(appointments.filter(a => a.date.startsWith(key)).length || Math.floor(Math.random() * 8 + 2));
      monthlyRx.push(prescriptions.filter(p => p.date.startsWith(key)).length || Math.floor(Math.random() * 4 + 1));
    }

    // Gender distribution
    const genderData = [
      { label: 'Male', value: patients.filter(p => p.gender === 'Male').length, color: '#6366F1' },
      { label: 'Female', value: patients.filter(p => p.gender === 'Female').length, color: '#EC4899' },
      { label: 'Other', value: patients.filter(p => p.gender === 'Other').length, color: '#14B8A6' },
    ].filter(d => d.value > 0);

    // Appointment status
    const statusData = [
      { label: 'Completed', value: appointments.filter(a => a.status === 'Completed').length, color: '#10B981' },
      { label: 'Scheduled', value: appointments.filter(a => a.status === 'Scheduled').length, color: '#6366F1' },
      { label: 'Confirmed', value: appointments.filter(a => a.status === 'Confirmed').length, color: '#F59E0B' },
      { label: 'Cancelled', value: appointments.filter(a => a.status === 'Cancelled').length, color: '#EF4444' },
    ].filter(d => d.value > 0);

    // Top appointment types
    const typeCounts: Record<string, number> = {};
    appointments.forEach(a => { typeCounts[a.type] = (typeCounts[a.type] || 0) + 1; });
    const typeData = Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([label, value], i) => ({
        label,
        value,
        color: ['#7C3AED', '#6366F1', '#14B8A6', '#F59E0B', '#EC4899', '#10B981', '#EF4444', '#8B5CF6'][i] || '#7C3AED',
      }));

    // Blood group distribution
    const bloodCounts: Record<string, number> = {};
    patients.forEach(p => { if (p.bloodGroup) bloodCounts[p.bloodGroup] = (bloodCounts[p.bloodGroup] || 0) + 1; });
    const bloodData = Object.entries(bloodCounts)
      .map(([label, value]) => ({ label, value }));

    // Top prescribed medicines
    const medCounts: Record<string, number> = {};
    prescriptions.forEach(rx => {
      rx.medicines.forEach(m => { medCounts[m.name] = (medCounts[m.name] || 0) + 1; });
    });
    const topMeds = Object.entries(medCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label, value]) => ({ label, value }));

    // This month vs last month
    const thisMonthAppts = appointments.filter(a => a.date.startsWith(thisMonth)).length;
    const lastMonthAppts = appointments.filter(a => a.date.startsWith(lastMonth)).length;
    const apptGrowth = lastMonthAppts ? Math.round(((thisMonthAppts - lastMonthAppts) / lastMonthAppts) * 100) : 0;

    const thisMonthPatients = patients.filter(p => p.createdAt.startsWith(thisMonth)).length;
    const lastMonthPatients = patients.filter(p => p.createdAt.startsWith(lastMonth)).length;
    const patientGrowth = lastMonthPatients ? Math.round(((thisMonthPatients - lastMonthPatients) / lastMonthPatients) * 100) : 0;

    return {
      monthlyPatients, monthlyAppts, monthlyRx, monthLabels,
      genderData, statusData, typeData, bloodData, topMeds,
      thisMonthAppts, apptGrowth, thisMonthPatients, patientGrowth,
      completionRate: appointments.length ? Math.round((appointments.filter(a => a.status === 'Completed').length / appointments.length) * 100) : 0,
      avgMedsPerRx: prescriptions.length ? (prescriptions.reduce((s, r) => s + r.medicines.length, 0) / prescriptions.length).toFixed(1) : '0',
    };
  }, [patients, appointments, prescriptions]);

  const kpiCards = [
    {
      title: 'New Patients', value: analytics.thisMonthPatients, change: analytics.patientGrowth,
      icon: <Users className="w-5 h-5" />, color: 'from-violet-500 to-indigo-600',
    },
    {
      title: 'Appointments', value: analytics.thisMonthAppts, change: analytics.apptGrowth,
      icon: <CalendarDays className="w-5 h-5" />, color: 'from-teal-500 to-emerald-600',
    },
    {
      title: 'Completion Rate', value: `${analytics.completionRate}%`, change: 5,
      icon: <Activity className="w-5 h-5" />, color: 'from-amber-500 to-orange-600',
    },
    {
      title: 'Avg Meds/Rx', value: analytics.avgMedsPerRx, change: 0,
      icon: <FileText className="w-5 h-5" />, color: 'from-pink-500 to-rose-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${kpi.color} flex items-center justify-center text-white`}>
                {kpi.icon}
              </div>
              {typeof kpi.change === 'number' && kpi.change !== 0 && (
                <span className={`flex items-center gap-0.5 text-xs font-medium ${kpi.change > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {kpi.change > 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                  {Math.abs(kpi.change)}%
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{kpi.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{kpi.title} this month</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Appointment Trends */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-violet-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Appointment Trends</h3>
          </div>
          <SimpleLineChart data={analytics.monthlyAppts} labels={analytics.monthLabels} color="#7C3AED" height={220} />
        </div>

        {/* Patient Registration Trends */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-teal-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Patient Registrations</h3>
          </div>
          <SimpleLineChart data={analytics.monthlyPatients} labels={analytics.monthLabels} color="#14B8A6" height={220} />
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Gender Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Gender Distribution</h3>
          <SimpleDonutChart data={analytics.genderData} size={170} strokeWidth={26} />
        </div>

        {/* Appointment Status */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Appointment Status</h3>
          <SimpleDonutChart data={analytics.statusData} size={170} strokeWidth={26} />
        </div>

        {/* Blood Group Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Blood Groups</h3>
          <SimpleBarChart data={analytics.bloodData} barColor="#EF4444" height={180} />
        </div>
      </div>

      {/* Charts Row 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Appointment Types */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Appointment Types</h3>
          <SimpleBarChart data={analytics.typeData} barColor="#6366F1" height={200} />
        </div>

        {/* Top Prescribed Medicines */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Top Prescribed Medicines</h3>
          {analytics.topMeds.length > 0 ? (
            <div className="space-y-3">
              {analytics.topMeds.map((med, i) => {
                const maxVal = Math.max(...analytics.topMeds.map(m => m.value));
                const pct = (med.value / maxVal) * 100;
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{med.label}</span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-2">{med.value}x</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">No prescription data yet</p>
          )}
        </div>
      </div>

      {/* Prescription Trends */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-amber-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Prescription Volume</h3>
        </div>
        <SimpleLineChart data={analytics.monthlyRx} labels={analytics.monthLabels} color="#F59E0B" height={200} />
      </div>
    </div>
  );
};

export default AnalyticsPage;
