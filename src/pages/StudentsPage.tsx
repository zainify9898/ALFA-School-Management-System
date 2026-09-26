import { useState, useMemo } from 'react';
import { store } from '../store';
import type { Student } from '../types';

const CLASSES = ['1','2','3','4','5','6','7','8','9','10'];
const SECTIONS = ['A','B','C','D'];

interface Props { onToast: (msg: string, type?: 'success'|'error'|'warning') => void; }

export default function StudentsPage({ onToast }: Props) {
  const [students, setStudents] = useState<Student[]>(() => store.getStudents());
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Student | null>(null);
  const [form, setForm] = useState<Partial<Student>>({});

  const filtered = useMemo(() => students.filter(s => {
    const q = search.toLowerCase();
    const matchQ = !q || s.name.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q) || s.parentName.toLowerCase().includes(q);
    const matchClass = !filterClass || s.class === filterClass;
    const matchStatus = !filterStatus || s.status === filterStatus;
    return matchQ && matchClass && matchStatus;
  }), [students, search, filterClass, filterStatus]);

  const save = (data: Student[]) => { store.saveStudents(data); setStudents(data); };

  const nextId = () => {
    const year = new Date().getFullYear();
    const max = students.reduce((m, s) => {
      const n = parseInt(s.studentId.split('-')[2] || '0');
      return n > m ? n : m;
    }, 0);
    return `ALFA-${year}-${String(max + 1).padStart(3, '0')}`;
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ status: 'Active', admissionDate: new Date().toISOString().slice(0,10), monthlyFee: 3000 });
    setShowModal(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({ ...s });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name?.trim()) return onToast('Student name is required', 'error');
    if (!form.class) return onToast('Class is required', 'error');

    let updated: Student[];
    if (editing) {
      updated = students.map(s => s.id === editing.id ? { ...s, ...form } as Student : s);
      onToast('Student updated successfully');
    } else {
      const newStudent: Student = {
        id: `s${Date.now()}`,
        studentId: nextId(),
        name: form.name!,
        class: form.class!,
        section: form.section || 'A',
        rollNo: form.rollNo || '',
        phone: form.phone || '',
        parentName: form.parentName || '',
        address: form.address || '',
        status: form.status as 'Active' | 'Left' || 'Active',
        admissionDate: form.admissionDate || new Date().toISOString().slice(0,10),
        monthlyFee: form.monthlyFee || 3000,
      };
      updated = [...students, newStudent];
      onToast('Student added successfully');
    }
    save(updated);
    setShowModal(false);
  };

  const handleDelete = (s: Student) => {
    const updated = students.filter(x => x.id !== s.id);
    save(updated);
    setDeleteConfirm(null);
    onToast('Student deleted', 'warning');
  };

  const f = (key: keyof Student, val: string | number) => setForm(p => ({ ...p, [key]: val }));

  return (
    <div className="page-enter" style={{ padding: 24, flex: 1 }}>
      {/* Header */}
      <div className="section-header">
        <div>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 18, color: 'var(--brand-navy)' }}>
            Student Records
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--muted-foreground)', marginTop: 2 }}>
            {students.filter(s=>s.status==='Active').length} active · {students.filter(s=>s.status==='Left').length} left · {students.length} total
          </div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Student</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <span style={{ color: 'var(--muted-foreground)', fontSize: 14 }}>🔍</span>
          <input placeholder="Search by name, ID, parent..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', fontSize: 14 }}>✕</button>}
        </div>
        <select className="form-input" style={{ width: 130 }} value={filterClass} onChange={e => setFilterClass(e.target.value)}>
          <option value="">All Classes</option>
          {CLASSES.map(c => <option key={c} value={c}>Class {c}</option>)}
        </select>
        <select className="form-input" style={{ width: 130 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Left">Left</option>
        </select>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: 10, border: '1px solid var(--border)', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted-foreground)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🎓</div>
            <div style={{ fontWeight: 600 }}>No students found</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>{search ? 'Try different search terms' : 'Add a student to get started'}</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Class / Section</th>
                <th>Parent Name</th>
                <th>Phone</th>
                <th>Monthly Fee</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--brand-indigo)' }}>{s.studentId}</span></td>
                  <td><span style={{ fontWeight: 600 }}>{s.name}</span></td>
                  <td>Class {s.class} – {s.section}</td>
                  <td>{s.parentName}</td>
                  <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{s.phone}</td>
                  <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>Rs. {s.monthlyFee.toLocaleString()}</td>
                  <td>
                    <span className={`badge ${s.status === 'Active' ? 'badge-success' : 'badge-gray'}`}>{s.status}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(s)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted-foreground)' }}>Showing {filtered.length} of {students.length} records</div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-box" style={{ maxWidth: 560 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, color: 'var(--brand-navy)' }}>
                {editing ? '✏️ Edit Student' : '+ Add New Student'}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>

            {!editing && (
              <div style={{ background: 'var(--muted)', borderRadius: 6, padding: '8px 12px', marginBottom: 16, fontSize: 12, color: 'var(--muted-foreground)' }}>
                Auto ID: <strong style={{ color: 'var(--brand-indigo)', fontFamily: 'JetBrains Mono, monospace' }}>{nextId()}</strong>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Full Name *</label>
                <input className="form-input" value={form.name || ''} onChange={e => f('name', e.target.value)} placeholder="Student's full name" />
              </div>
              <div>
                <label className="form-label">Class *</label>
                <select className="form-input" value={form.class || ''} onChange={e => f('class', e.target.value)}>
                  <option value="">Select Class</option>
                  {CLASSES.map(c => <option key={c} value={c}>Class {c}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Section</label>
                <select className="form-input" value={form.section || 'A'} onChange={e => f('section', e.target.value)}>
                  {SECTIONS.map(s => <option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Roll No.</label>
                <input className="form-input" value={form.rollNo || ''} onChange={e => f('rollNo', e.target.value)} placeholder="Roll number" />
              </div>
              <div>
                <label className="form-label">Monthly Fee (Rs.)</label>
                <input className="form-input" type="number" value={form.monthlyFee || ''} onChange={e => f('monthlyFee', Number(e.target.value))} placeholder="3000" />
              </div>
              <div>
                <label className="form-label">Parent/Guardian Name</label>
                <input className="form-input" value={form.parentName || ''} onChange={e => f('parentName', e.target.value)} placeholder="Father/Guardian name" />
              </div>
              <div>
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={form.phone || ''} onChange={e => f('phone', e.target.value)} placeholder="03XXXXXXXXX" />
              </div>
              <div>
                <label className="form-label">Admission Date</label>
                <input className="form-input" type="date" value={form.admissionDate || ''} onChange={e => f('admissionDate', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Status</label>
                <select className="form-input" value={form.status || 'Active'} onChange={e => f('status', e.target.value)}>
                  <option value="Active">Active</option>
                  <option value="Left">Left</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Address</label>
                <input className="form-input" value={form.address || ''} onChange={e => f('address', e.target.value)} placeholder="Home address" />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>{editing ? '✓ Update Student' : '+ Add Student'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 400 }}>
            <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🗑️</div>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, color: 'var(--brand-navy)', marginBottom: 8 }}>Delete Student?</div>
              <div style={{ fontSize: 14, color: 'var(--muted-foreground)', marginBottom: 4 }}>
                This will permanently delete <strong>{deleteConfirm.name}</strong>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--muted-foreground)' }}>ID: {deleteConfirm.studentId}</div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 4 }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>🗑 Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
