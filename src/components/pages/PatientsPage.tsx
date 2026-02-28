import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import {
  Search, Plus, Edit3, Trash2, Users, Phone, Mail,
  MapPin, Droplets, ChevronLeft, ChevronRight, Filter,
} from 'lucide-react';
import type { Patient } from '@/utils/mockData';

const ITEMS_PER_PAGE = 8;

const emptyForm = {
  name: '', age: '', gender: 'Male' as Patient['gender'], phone: '', email: '',
  address: '', bloodGroup: '', medicalHistory: '',
};

const PatientsPage: React.FC = () => {
  const { patients, addPatient, updatePatient, deletePatient, highlightedItemId, setHighlightedItemId } = useAppContext();
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Handle highlighted item from global search
  useEffect(() => {
    if (highlightedItemId) {
      const patient = patients.find(p => p.id === highlightedItemId);
      if (patient) {
        // Find which page the patient is on and navigate there
        const idx = patients.indexOf(patient);
        const targetPage = Math.floor(idx / ITEMS_PER_PAGE) + 1;
        setPage(targetPage);
        setSearch('');
        setGenderFilter('all');
        // Auto-open edit modal
        openEdit(patient);
        // Scroll to the row after a brief delay
        setTimeout(() => {
          const el = document.getElementById(`patient-row-${highlightedItemId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  }, [highlightedItemId, patients]);

  const filtered = useMemo(() => {
    let result = patients;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.bloodGroup.toLowerCase().includes(q)
      );
    }
    if (genderFilter !== 'all') {
      result = result.filter(p => p.gender === genderFilter);
    }
    return result;
  }, [patients, search, genderFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (patient: Patient) => {
    setEditingId(patient.id);
    setForm({
      name: patient.name, age: String(patient.age), gender: patient.gender,
      phone: patient.phone, email: patient.email, address: patient.address,
      bloodGroup: patient.bloodGroup, medicalHistory: patient.medicalHistory,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.age || isNaN(Number(form.age)) || Number(form.age) < 0 || Number(form.age) > 150) errs.age = 'Valid age required';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const data = {
      name: form.name.trim(),
      age: Number(form.age),
      gender: form.gender,
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      bloodGroup: form.bloodGroup.trim(),
      medicalHistory: form.medicalHistory.trim(),
    };
    if (editingId) {
      updatePatient(editingId, data);
    } else {
      addPatient(data);
    }
    setModalOpen(false);
    setHighlightedItemId(null);
  };

  const handleDelete = () => {
    if (deleteConfirm) {
      deletePatient(deleteConfirm);
      setDeleteConfirm(null);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setHighlightedItemId(null);
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 outline-none transition-colors ${
      errors[field] ? 'border-red-400 focus:border-red-500' : 'border-slate-200 dark:border-slate-600 focus:border-violet-500 dark:focus:border-violet-400'
    }`;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full sm:w-auto">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search patients..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-violet-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={genderFilter}
              onChange={e => { setGenderFilter(e.target.value); setPage(1); }}
              className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-violet-500"
            >
              <option value="all">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Add Patient
        </button>
      </div>

      {/* Results count */}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Showing {paginated.length} of {filtered.length} patients
      </p>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-10 h-10 text-slate-400" />}
          title="No patients found"
          description={search ? 'Try adjusting your search or filters.' : 'Add your first patient to get started.'}
          actionLabel="Add Patient"
          onAction={openAdd}
        />
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/30">
                  <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3">Patient</th>
                  <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3 hidden sm:table-cell">Age / Gender</th>
                  <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3 hidden md:table-cell">Contact</th>
                  <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3 hidden lg:table-cell">Blood</th>
                  <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3 hidden xl:table-cell">Address</th>
                  <th className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((patient, idx) => {
                  const isHighlighted = patient.id === highlightedItemId;
                  return (
                    <tr
                      key={patient.id}
                      id={`patient-row-${patient.id}`}
                      className={`border-t border-slate-100 dark:border-slate-700/50 transition-all duration-500 ${
                        isHighlighted
                          ? 'bg-violet-50 dark:bg-violet-900/20 ring-2 ring-inset ring-violet-300 dark:ring-violet-700'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-700/20'
                      }`}
                      style={{ animationDelay: `${idx * 30}ms` }}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${
                            isHighlighted
                              ? 'bg-gradient-to-br from-violet-500 to-purple-600 ring-2 ring-violet-300 dark:ring-violet-600'
                              : 'bg-gradient-to-br from-violet-400 to-indigo-500'
                          }`}>
                            {patient.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{patient.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{patient.email || 'No email'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <p className="text-sm text-slate-700 dark:text-slate-300">{patient.age} yrs</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{patient.gender}</p>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <div className="flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-300">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span className="truncate">{patient.phone}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400">
                          <Droplets className="w-3 h-3" />
                          {patient.bloodGroup || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden xl:table-cell">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-[200px]">
                          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{patient.address || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEdit(patient)}
                            className="p-2 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-900/20 text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(patient.id)}
                            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).slice(
                  Math.max(0, page - 3), Math.min(totalPages, page + 2)
                ).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                      p === page
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={handleModalClose}
        title={editingId ? 'Edit Patient' : 'Add New Patient'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Full Name *</label>
              <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputClass('name')} placeholder="John Doe" />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Age *</label>
              <input type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} className={inputClass('age')} placeholder="35" />
              {errors.age && <p className="text-xs text-red-500 mt-1">{errors.age}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Gender</label>
              <select value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value as Patient['gender'] }))} className={inputClass('gender')}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Phone *</label>
              <input type="text" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className={inputClass('phone')} placeholder="+1 555-0100" />
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={inputClass('email')} placeholder="john@email.com" />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Blood Group</label>
              <select value={form.bloodGroup} onChange={e => setForm(f => ({ ...f, bloodGroup: e.target.value }))} className={inputClass('bloodGroup')}>
                <option value="">Select</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Address</label>
            <input type="text" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className={inputClass('address')} placeholder="123 Main St, City" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Medical History</label>
            <textarea
              value={form.medicalHistory}
              onChange={e => setForm(f => ({ ...f, medicalHistory: e.target.value }))}
              className={`${inputClass('medicalHistory')} resize-none`}
              rows={3}
              placeholder="Previous conditions, allergies, surgeries..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={handleModalClose} className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25">
              {editingId ? 'Update Patient' : 'Add Patient'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteConfirm}
        title="Delete Patient"
        message="Are you sure you want to delete this patient? This action cannot be undone and will remove all associated records."
        confirmLabel="Delete Patient"
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm(null)}
      />
    </div>
  );
};

export default PatientsPage;
