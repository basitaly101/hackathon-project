import React, { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import {
  Sun, Moon, Save, Building2, User, Phone, Mail, MapPin,
  Bell, BellOff, Globe, RotateCcw, CheckCircle2, Trash2,
} from 'lucide-react';

const SettingsPage: React.FC = () => {
  const { settings, updateSettings, toggleDarkMode, patients, appointments, prescriptions } = useAppContext();
  const [form, setForm] = useState({
    clinicName: settings.clinicName,
    doctorName: settings.doctorName,
    specialization: settings.specialization,
    phone: settings.phone,
    email: settings.email,
    address: settings.address,
  });
  const [saved, setSaved] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
      window.location.reload();
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-violet-500 dark:focus:border-violet-400 transition-colors";

  const storageUsed = () => {
    if (typeof window === 'undefined') return '0 KB';
    let total = 0;
    for (const key of Object.keys(localStorage)) {
      total += (localStorage.getItem(key) || '').length;
    }
    return `${(total / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Clinic Profile */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Clinic Profile</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Manage your clinic information</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Building2 className="w-3.5 h-3.5" /> Clinic Name
            </label>
            <input type="text" value={form.clinicName} onChange={e => setForm(f => ({ ...f, clinicName: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <User className="w-3.5 h-3.5" /> Doctor Name
            </label>
            <input type="text" value={form.doctorName} onChange={e => setForm(f => ({ ...f, doctorName: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Globe className="w-3.5 h-3.5" /> Specialization
            </label>
            <input type="text" value={form.specialization} onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Phone className="w-3.5 h-3.5" /> Phone
            </label>
            <input type="text" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Mail className="w-3.5 h-3.5" /> Email
            </label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <MapPin className="w-3.5 h-3.5" /> Address
            </label>
            <input type="text" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className={inputClass} />
          </div>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25"
          >
            {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Appearance */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Appearance</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">Customize the look and feel</p>

        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 border border-slate-200 dark:border-slate-600">
          <div className="flex items-center gap-3">
            {settings.darkMode ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {settings.darkMode ? 'Dark Mode' : 'Light Mode'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {settings.darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              </p>
            </div>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
              settings.darkMode ? 'bg-violet-600' : 'bg-slate-300'
            }`}
          >
            <div
              className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform duration-300 ${
                settings.darkMode ? 'translate-x-7' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Notifications</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">Manage notification preferences</p>

        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 border border-slate-200 dark:border-slate-600">
          <div className="flex items-center gap-3">
            {settings.notificationsEnabled ? <Bell className="w-5 h-5 text-violet-500" /> : <BellOff className="w-5 h-5 text-slate-400" />}
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Notifications {settings.notificationsEnabled ? 'Enabled' : 'Disabled'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Appointment reminders and alerts
              </p>
            </div>
          </div>
          <button
            onClick={() => updateSettings({ notificationsEnabled: !settings.notificationsEnabled })}
            className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
              settings.notificationsEnabled ? 'bg-violet-600' : 'bg-slate-300'
            }`}
          >
            <div
              className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform duration-300 ${
                settings.notificationsEnabled ? 'translate-x-7' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Data Management</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">Manage your local data storage</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 text-center">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{patients.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Patients</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 text-center">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{appointments.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Appointments</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 text-center">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{prescriptions.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Prescriptions</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 text-center">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{storageUsed()}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Storage Used</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              const data = {
                patients: JSON.parse(localStorage.getItem('patients') || '[]'),
                appointments: JSON.parse(localStorage.getItem('appointments') || '[]'),
                prescriptions: JSON.parse(localStorage.getItem('prescriptions') || '[]'),
                settings: JSON.parse(localStorage.getItem('settings') || '{}'),
              };
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `medvault-backup-${new Date().toISOString().split('T')[0]}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <Save className="w-4 h-4" /> Export Data
          </button>

          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer">
            <RotateCcw className="w-4 h-4" /> Import Data
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={e => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                  try {
                    const data = JSON.parse(ev.target?.result as string);
                    if (data.patients) localStorage.setItem('patients', JSON.stringify(data.patients));
                    if (data.appointments) localStorage.setItem('appointments', JSON.stringify(data.appointments));
                    if (data.prescriptions) localStorage.setItem('prescriptions', JSON.stringify(data.prescriptions));
                    if (data.settings) localStorage.setItem('settings', JSON.stringify(data.settings));
                    window.location.reload();
                  } catch {
                    alert('Invalid backup file');
                  }
                };
                reader.readAsText(file);
              }}
            />
          </label>

          <button
            onClick={() => setResetConfirm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Reset All Data
          </button>
        </div>
      </div>

      {/* Reset Confirmation */}
      {resetConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setResetConfirm(false)} />
          <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
                <Trash2 className="w-8 h-8 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Reset All Data?</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                This will permanently delete all patients, appointments, prescriptions, and settings. Fresh mock data will be loaded.
              </p>
              <div className="flex gap-3 w-full">
                <button onClick={() => setResetConfirm(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                  Cancel
                </button>
                <button onClick={handleReset} className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-medium text-sm transition-colors shadow-lg">
                  Reset Everything
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
