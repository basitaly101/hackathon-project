import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import {
  Plus, Calendar, List, ChevronLeft, ChevronRight, Clock,
  CheckCircle2, XCircle, AlertCircle, Edit3, Trash2, Filter,
} from 'lucide-react';
import type { Appointment } from '@/utils/mockData';

const statusColors: Record<string, string> = {
  Scheduled: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
  Confirmed: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  Completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  Cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800',
};

const calendarDotColors: Record<string, string> = {
  Scheduled: 'bg-indigo-500', Confirmed: 'bg-amber-500', Completed: 'bg-emerald-500', Cancelled: 'bg-red-500',
};

const statusIcon = (status: string) => {
  switch (status) {
    case 'Completed': return <CheckCircle2 className="w-4 h-4" />;
    case 'Cancelled': return <XCircle className="w-4 h-4" />;
    case 'Confirmed': return <AlertCircle className="w-4 h-4" />;
    default: return <Clock className="w-4 h-4" />;
  }
};

const emptyForm = {
  patientName: '', date: '', time: '09:00', type: 'General Checkup',
  status: 'Scheduled' as Appointment['status'], notes: '', patientId: '',
};

const AppointmentsPage: React.FC = () => {
  const { appointments, patients, addAppointment, updateAppointment, deleteAppointment, highlightedItemId, setHighlightedItemId } = useAppContext();
  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const types = ['General Checkup', 'Follow-up', 'Consultation', 'Lab Review', 'Vaccination', 'Emergency', 'Physical Therapy', 'Dental Cleaning'];
  const times = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];

  // Handle highlighted item from global search
  useEffect(() => {
    if (highlightedItemId) {
      const appt = appointments.find(a => a.id === highlightedItemId);
      if (appt) {
        setView('list');
        setStatusFilter('all');
        setSelectedDate(null);
        openEdit(appt);
        setTimeout(() => {
          const el = document.getElementById(`appt-card-${highlightedItemId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  }, [highlightedItemId, appointments]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: { date: string; day: number; isCurrentMonth: boolean }[] = [];
    const prevDays = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevDays - i;
      const m = month === 0 ? 12 : month;
      const y = month === 0 ? year - 1 : year;
      days.push({ date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, day: d, isCurrentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({ date: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, day: d, isCurrentMonth: true });
    }
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      const m = month + 2 > 12 ? 1 : month + 2;
      const y = month + 2 > 12 ? year + 1 : year;
      days.push({ date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, day: d, isCurrentMonth: false });
    }
    return days;
  }, [currentMonth]);

  const appointmentsByDate = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    appointments.forEach(a => { if (!map[a.date]) map[a.date] = []; map[a.date].push(a); });
    return map;
  }, [appointments]);

  const filteredList = useMemo(() => {
    let result = appointments;
    if (statusFilter !== 'all') result = result.filter(a => a.status === statusFilter);
    if (selectedDate) result = result.filter(a => a.date === selectedDate);
    return result.sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  }, [appointments, statusFilter, selectedDate]);

  const today = new Date().toISOString().split('T')[0];

  const openAdd = (date?: string) => {
    setEditingId(null);
    setForm({ ...emptyForm, date: date || today });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (appt: Appointment) => {
    setEditingId(appt.id);
    setForm({ patientName: appt.patientName, patientId: appt.patientId, date: appt.date, time: appt.time, type: appt.type, status: appt.status, notes: appt.notes });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.patientName.trim()) errs.patientName = 'Patient is required';
    if (!form.date) errs.date = 'Date is required';
    if (!form.time) errs.time = 'Time is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const data = { patientId: form.patientId || '', patientName: form.patientName.trim(), date: form.date, time: form.time, type: form.type, status: form.status, notes: form.notes.trim() };
    if (editingId) { updateAppointment(editingId, data); } else { addAppointment(data); }
    setModalOpen(false);
    setHighlightedItemId(null);
  };

  const handleDelete = () => { if (deleteConfirm) { deleteAppointment(deleteConfirm); setDeleteConfirm(null); } };
  const handleModalClose = () => { setModalOpen(false); setHighlightedItemId(null); };
  const prevMonth = () => setCurrentMonth(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));

  const inputClass = (field: string) =>
    `w-full px-3 py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 outline-none transition-colors ${
      errors[field] ? 'border-red-400' : 'border-slate-200 dark:border-slate-600 focus:border-violet-500'
    }`;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            <button onClick={() => setView('calendar')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${view === 'calendar' ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-slate-500'}`}>
              <Calendar className="w-3.5 h-3.5" /> Calendar
            </button>
            <button onClick={() => setView('list')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${view === 'list' ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-slate-500'}`}>
              <List className="w-3.5 h-3.5" /> List
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 outline-none">
              <option value="all">All Status</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          {selectedDate && <button onClick={() => setSelectedDate(null)} className="text-xs text-violet-600 dark:text-violet-400 hover:underline">Clear date filter</button>}
        </div>
        <button onClick={() => openAdd()} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25 whitespace-nowrap">
          <Plus className="w-4 h-4" /> New Appointment
        </button>
      </div>

      {/* Calendar View */}
      {view === 'calendar' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 md:p-6">
          <div className="flex items-center justify-between mb-5">
            <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"><ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" /></button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{currentMonth.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h3>
            <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"><ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-300" /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => {
              const dayAppts = appointmentsByDate[day.date] || [];
              const isToday = day.date === today;
              const isSelected = day.date === selectedDate;
              const filteredDayAppts = statusFilter === 'all' ? dayAppts : dayAppts.filter(a => a.status === statusFilter);
              return (
                <button key={i} onClick={() => { setSelectedDate(day.date === selectedDate ? null : day.date); setView('list'); }}
                  className={`relative min-h-[60px] md:min-h-[80px] p-1.5 rounded-xl text-left transition-all border ${
                    isSelected ? 'border-violet-400 bg-violet-50 dark:bg-violet-900/20 dark:border-violet-600'
                    : isToday ? 'border-violet-200 bg-violet-50/50 dark:bg-violet-900/10 dark:border-violet-800'
                    : day.isCurrentMonth ? 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/30' : 'border-transparent opacity-40'
                  }`}>
                  <span className={`text-xs font-medium ${isToday ? 'w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center' : day.isCurrentMonth ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400'}`}>{day.day}</span>
                  {filteredDayAppts.length > 0 && (
                    <div className="flex flex-wrap gap-0.5 mt-1">
                      {filteredDayAppts.slice(0, 3).map((a, j) => (<div key={j} className={`w-1.5 h-1.5 rounded-full ${calendarDotColors[a.status] || 'bg-slate-400'}`} />))}
                      {filteredDayAppts.length > 3 && <span className="text-[8px] text-slate-400">+{filteredDayAppts.length - 3}</span>}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            {Object.entries(calendarDotColors).map(([status, color]) => (
              <div key={status} className="flex items-center gap-1.5"><div className={`w-2.5 h-2.5 rounded-full ${color}`} /><span className="text-xs text-slate-500 dark:text-slate-400">{status}</span></div>
            ))}
          </div>
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="space-y-3">
          {filteredList.length === 0 ? (
            <EmptyState icon={<Calendar className="w-10 h-10 text-slate-400" />} title="No appointments found" description={selectedDate ? `No appointments on ${selectedDate}` : 'Schedule your first appointment.'} actionLabel="New Appointment" onAction={() => openAdd(selectedDate || undefined)} />
          ) : (
            filteredList.map(appt => {
              const isHighlighted = appt.id === highlightedItemId;
              return (
                <div key={appt.id} id={`appt-card-${appt.id}`}
                  className={`bg-white dark:bg-slate-800 rounded-2xl border p-4 transition-all ${
                    isHighlighted ? 'border-violet-400 dark:border-violet-600 ring-2 ring-violet-200 dark:ring-violet-800 shadow-lg shadow-violet-500/10' : 'border-slate-200 dark:border-slate-700 hover:shadow-md'
                  }`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${statusColors[appt.status]}`}>{statusIcon(appt.status)}</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{appt.patientName}</h4>
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${statusColors[appt.status]}`}>{appt.status}</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{appt.type}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {appt.date}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {appt.time}</span>
                        </div>
                        {appt.notes && <p className="text-xs text-slate-400 mt-1.5 italic">{appt.notes}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {appt.status !== 'Completed' && appt.status !== 'Cancelled' && (
                        <button onClick={() => updateAppointment(appt.id, { status: 'Completed' })} className="p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-400 hover:text-emerald-600 transition-colors" title="Mark Complete"><CheckCircle2 className="w-4 h-4" /></button>
                      )}
                      <button onClick={() => openEdit(appt)} className="p-2 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-900/20 text-slate-400 hover:text-violet-600 transition-colors" title="Edit"><Edit3 className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteConfirm(appt.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={handleModalClose} title={editingId ? 'Edit Appointment' : 'New Appointment'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Patient *</label>
            <select value={form.patientId} onChange={e => { const p = patients.find(pt => pt.id === e.target.value); setForm(f => ({ ...f, patientId: e.target.value, patientName: p?.name || '' })); }} className={inputClass('patientName')}>
              <option value="">Select patient</option>
              {patients.map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}
            </select>
            {!form.patientId && <input type="text" value={form.patientName} onChange={e => setForm(f => ({ ...f, patientName: e.target.value }))} className={`${inputClass('patientName')} mt-2`} placeholder="Or type patient name" />}
            {errors.patientName && <p className="text-xs text-red-500 mt-1">{errors.patientName}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date *</label><input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className={inputClass('date')} />{errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}</div>
            <div><label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Time *</label><select value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} className={inputClass('time')}>{times.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Type</label><select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className={inputClass('type')}>{types.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
            <div><label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Status</label><select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Appointment['status'] }))} className={inputClass('status')}><option value="Scheduled">Scheduled</option><option value="Confirmed">Confirmed</option><option value="Completed">Completed</option><option value="Cancelled">Cancelled</option></select></div>
          </div>
          <div><label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Notes</label><textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className={`${inputClass('notes')} resize-none`} rows={2} placeholder="Optional notes..." /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={handleModalClose} className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Cancel</button>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25">{editingId ? 'Update' : 'Create'} Appointment</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteConfirm} title="Delete Appointment" message="Are you sure you want to delete this appointment?" confirmLabel="Delete" onConfirm={handleDelete} onCancel={() => setDeleteConfirm(null)} />
    </div>
  );
};

export default AppointmentsPage;
