import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import {
  Plus, Search, Edit3, Trash2, FileText, Printer, Eye,
  PlusCircle, MinusCircle, Pill, Calendar,
} from 'lucide-react';
import type { Prescription } from '@/utils/mockData';

const emptyMedicine = { name: '', dosage: '', duration: '', instructions: '' };
const emptyForm = {
  patientName: '', patientId: '', date: new Date().toISOString().split('T')[0],
  diagnosis: '', medicines: [{ ...emptyMedicine }], notes: '',
};

const PrescriptionsPage: React.FC = () => {
  const { prescriptions, patients, addPrescription, updatePrescription, deletePrescription, settings, highlightedItemId, setHighlightedItemId } = useAppContext();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewRx, setPreviewRx] = useState<Prescription | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  // Handle highlighted item from global search
  useEffect(() => {
    if (highlightedItemId) {
      const rx = prescriptions.find(p => p.id === highlightedItemId);
      if (rx) {
        setSearch('');
        openEdit(rx);
        setTimeout(() => {
          const el = document.getElementById(`rx-card-${highlightedItemId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  }, [highlightedItemId, prescriptions]);

  const filtered = useMemo(() => {
    if (!search) return prescriptions;
    const q = search.toLowerCase();
    return prescriptions.filter(p =>
      p.patientName.toLowerCase().includes(q) || p.diagnosis.toLowerCase().includes(q) || p.medicines.some(m => m.name.toLowerCase().includes(q))
    );
  }, [prescriptions, search]);

  const openAdd = () => { setEditingId(null); setForm(emptyForm); setErrors({}); setModalOpen(true); };

  const openEdit = (rx: Prescription) => {
    setEditingId(rx.id);
    setForm({ patientName: rx.patientName, patientId: rx.patientId, date: rx.date, diagnosis: rx.diagnosis, medicines: rx.medicines.length ? rx.medicines.map(m => ({ ...m })) : [{ ...emptyMedicine }], notes: rx.notes });
    setErrors({});
    setModalOpen(true);
  };

  const openPreview = (rx: Prescription) => { setPreviewRx(rx); setPreviewOpen(true); };
  const addMedicineRow = () => { setForm(f => ({ ...f, medicines: [...f.medicines, { ...emptyMedicine }] })); };
  const removeMedicineRow = (idx: number) => { setForm(f => ({ ...f, medicines: f.medicines.filter((_, i) => i !== idx) })); };
  const updateMedicine = (idx: number, field: string, value: string) => { setForm(f => ({ ...f, medicines: f.medicines.map((m, i) => i === idx ? { ...m, [field]: value } : m) })); };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.patientName.trim()) errs.patientName = 'Patient is required';
    if (!form.date) errs.date = 'Date is required';
    if (!form.diagnosis.trim()) errs.diagnosis = 'Diagnosis is required';
    if (form.medicines.every(m => !m.name.trim())) errs.medicines = 'At least one medicine is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const data = { patientId: form.patientId, patientName: form.patientName.trim(), date: form.date, diagnosis: form.diagnosis.trim(), medicines: form.medicines.filter(m => m.name.trim()), notes: form.notes.trim() };
    if (editingId) { updatePrescription(editingId, data); } else { addPrescription(data); }
    setModalOpen(false);
    setHighlightedItemId(null);
  };

  const handleDelete = () => { if (deleteConfirm) { deletePrescription(deleteConfirm); setDeleteConfirm(null); } };
  const handleModalClose = () => { setModalOpen(false); setHighlightedItemId(null); };

  const handlePrint = () => {
    if (!printRef.current) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<html><head><title>Prescription</title><style>body{font-family:'Segoe UI',sans-serif;padding:40px;color:#1e293b}.header{border-bottom:2px solid #7c3aed;padding-bottom:16px;margin-bottom:24px}.header h1{color:#7c3aed;margin:0 0 4px;font-size:24px}.header p{margin:2px 0;color:#64748b;font-size:13px}table{width:100%;border-collapse:collapse;margin-bottom:20px}th{background:#f1f5f9;text-align:left;padding:8px 12px;font-size:12px;color:#64748b;border-bottom:1px solid #e2e8f0}td{padding:8px 12px;font-size:13px;border-bottom:1px solid #f1f5f9}.notes{background:#f8fafc;padding:12px;border-radius:8px;font-size:13px;color:#475569}.footer{margin-top:60px;text-align:right}.sig{border-top:1px solid #cbd5e1;padding-top:8px;display:inline-block}</style></head><body>${printRef.current.innerHTML}</body></html>`);
    printWindow.document.close();
    printWindow.print();
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 outline-none transition-colors ${errors[field] ? 'border-red-400' : 'border-slate-200 dark:border-slate-600 focus:border-violet-500'}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Search prescriptions..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-violet-500 transition-colors" />
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25 whitespace-nowrap">
          <Plus className="w-4 h-4" /> New Prescription
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<FileText className="w-10 h-10 text-slate-400" />} title="No prescriptions found" description={search ? 'Try a different search term.' : 'Create your first prescription.'} actionLabel="New Prescription" onAction={openAdd} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(rx => {
            const isHighlighted = rx.id === highlightedItemId;
            return (
              <div key={rx.id} id={`rx-card-${rx.id}`}
                className={`bg-white dark:bg-slate-800 rounded-2xl border p-5 transition-all group ${
                  isHighlighted ? 'border-violet-400 dark:border-violet-600 ring-2 ring-violet-200 dark:ring-violet-800 shadow-lg shadow-violet-500/10' : 'border-slate-200 dark:border-slate-700 hover:shadow-lg'
                }`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/30 dark:to-indigo-900/30 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{rx.patientName}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3" /> {rx.date}</p>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Diagnosis</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2">{rx.diagnosis}</p>
                </div>
                <div className="mb-3">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Medicines ({rx.medicines.length})</p>
                  <div className="space-y-1">
                    {rx.medicines.slice(0, 3).map((m, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <Pill className="w-3 h-3 text-violet-500 flex-shrink-0" />
                        <span className="text-slate-700 dark:text-slate-300 truncate">{m.name}</span>
                        <span className="text-slate-400 flex-shrink-0">{m.dosage}</span>
                      </div>
                    ))}
                    {rx.medicines.length > 3 && <p className="text-[10px] text-slate-400 pl-5">+{rx.medicines.length - 3} more</p>}
                  </div>
                </div>
                <div className="flex items-center gap-1 pt-3 border-t border-slate-100 dark:border-slate-700">
                  <button onClick={() => openPreview(rx)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"><Eye className="w-3.5 h-3.5" /> Preview</button>
                  <button onClick={() => openEdit(rx)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"><Edit3 className="w-3.5 h-3.5" /> Edit</button>
                  <button onClick={() => setDeleteConfirm(rx.id)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={handleModalClose} title={editingId ? 'Edit Prescription' : 'New Prescription'} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Patient *</label>
              <select value={form.patientId} onChange={e => { const p = patients.find(pt => pt.id === e.target.value); setForm(f => ({ ...f, patientId: e.target.value, patientName: p?.name || '' })); }} className={inputClass('patientName')}>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              {errors.patientName && <p className="text-xs text-red-500 mt-1">{errors.patientName}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date *</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className={inputClass('date')} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Diagnosis *</label>
              <input type="text" value={form.diagnosis} onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))} className={inputClass('diagnosis')} placeholder="e.g. Acute bronchitis" />
              {errors.diagnosis && <p className="text-xs text-red-500 mt-1">{errors.diagnosis}</p>}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Medicines *</label>
              <button type="button" onClick={addMedicineRow} className="flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 hover:underline"><PlusCircle className="w-3.5 h-3.5" /> Add Medicine</button>
            </div>
            {errors.medicines && <p className="text-xs text-red-500 mb-2">{errors.medicines}</p>}
            <div className="space-y-3">
              {form.medicines.map((med, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_100px_100px_1fr_32px] gap-2 items-start p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30">
                  <input type="text" value={med.name} placeholder="Medicine name" onChange={e => updateMedicine(idx, 'name', e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-violet-500" />
                  <input type="text" value={med.dosage} placeholder="Dosage" onChange={e => updateMedicine(idx, 'dosage', e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-violet-500" />
                  <input type="text" value={med.duration} placeholder="Duration" onChange={e => updateMedicine(idx, 'duration', e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-violet-500" />
                  <input type="text" value={med.instructions} placeholder="Instructions" onChange={e => updateMedicine(idx, 'instructions', e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-violet-500" />
                  {form.medicines.length > 1 && <button type="button" onClick={() => removeMedicineRow(idx)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 hover:text-red-600 transition-colors self-center"><MinusCircle className="w-4 h-4" /></button>}
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Notes</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className={`${inputClass('notes')} resize-none`} rows={2} placeholder="Follow-up instructions..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={handleModalClose} className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Cancel</button>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25">{editingId ? 'Update' : 'Create'} Prescription</button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} title="Prescription Preview" maxWidth="max-w-2xl">
        {previewRx && (
          <>
            <div ref={printRef}>
              <div style={{ borderBottom: '2px solid #7c3aed', paddingBottom: '16px', marginBottom: '24px' }}>
                <h1 style={{ color: '#7c3aed', fontSize: '20px', fontWeight: 'bold', marginBottom: '4px', margin: '0 0 4px 0' }}>{settings.clinicName}</h1>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '2px 0' }}>{settings.doctorName} — {settings.specialization}</p>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: '2px 0' }}>{settings.address} | {settings.phone}</p>
              </div>
              <div style={{ display: 'flex', gap: '40px', marginBottom: '16px' }}>
                <div style={{ fontSize: '13px' }}><strong style={{ color: '#334155' }}>Patient:</strong> {previewRx.patientName}</div>
                <div style={{ fontSize: '13px' }}><strong style={{ color: '#334155' }}>Date:</strong> {previewRx.date}</div>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>Diagnosis</h3>
                <p style={{ fontSize: '13px', color: '#475569' }}>{previewRx.diagnosis}</p>
              </div>
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '8px' }}>Prescribed Medicines</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr style={{ background: '#f1f5f9' }}>
                    <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: '11px', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>#</th>
                    <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: '11px', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>Medicine</th>
                    <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: '11px', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>Dosage</th>
                    <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: '11px', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>Duration</th>
                    <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: '11px', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>Instructions</th>
                  </tr></thead>
                  <tbody>{previewRx.medicines.map((m, i) => (
                    <tr key={i}>
                      <td style={{ padding: '8px 12px', fontSize: '12px', borderBottom: '1px solid #f1f5f9' }}>{i + 1}</td>
                      <td style={{ padding: '8px 12px', fontSize: '12px', fontWeight: '500', borderBottom: '1px solid #f1f5f9' }}>{m.name}</td>
                      <td style={{ padding: '8px 12px', fontSize: '12px', borderBottom: '1px solid #f1f5f9' }}>{m.dosage}</td>
                      <td style={{ padding: '8px 12px', fontSize: '12px', borderBottom: '1px solid #f1f5f9' }}>{m.duration}</td>
                      <td style={{ padding: '8px 12px', fontSize: '12px', borderBottom: '1px solid #f1f5f9' }}>{m.instructions}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              {previewRx.notes && <div style={{ marginTop: '16px', background: '#f8fafc', padding: '12px', borderRadius: '8px' }}><h3 style={{ fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '4px' }}>Notes</h3><p style={{ fontSize: '12px', color: '#475569' }}>{previewRx.notes}</p></div>}
              <div style={{ marginTop: '48px', textAlign: 'right' }}><div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '8px', display: 'inline-block' }}><p style={{ fontSize: '13px', fontWeight: '600', color: '#334155', margin: 0 }}>{settings.doctorName}</p><p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>{settings.specialization}</p></div></div>
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button onClick={() => setPreviewOpen(false)} className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Close</button>
              <button onClick={handlePrint} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/25"><Printer className="w-4 h-4" /> Print</button>
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog open={!!deleteConfirm} title="Delete Prescription" message="Are you sure you want to delete this prescription? This action cannot be undone." confirmLabel="Delete" onConfirm={handleDelete} onCancel={() => setDeleteConfirm(null)} />
    </div>
  );
};

export default PrescriptionsPage;
