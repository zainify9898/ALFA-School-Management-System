import { useState, useMemo } from 'react';
import { store } from '../store';
import type { FurnitureItem } from '../types';

const CATEGORIES = ['Seating', 'Desks', 'Tables', 'Storage', 'Boards', 'Other'];

interface Props { onToast: (msg: string, type?: 'success'|'error'|'warning') => void; }

export default function FurniturePage({ onToast }: Props) {
  const [items, setItems] = useState<FurnitureItem[]>(() => store.getFurniture());
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<FurnitureItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<FurnitureItem | null>(null);
  const [form, setForm] = useState<Partial<FurnitureItem>>({});
  const [errors, setErrors] = useState<string[]>([]);

  const filtered = useMemo(() => items.filter(i => {
    const q = search.toLowerCase();
    const mQ = !q || i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
    const mC = !filterCat || i.category === filterCat;
    return mQ && mC;
  }), [items, search, filterCat]);

  const totals = useMemo(() => ({
    total: items.reduce((a,i)=>a+i.total,0),
    good: items.reduce((a,i)=>a+i.good,0),
    repair: items.reduce((a,i)=>a+i.repair,0),
    replacement: items.reduce((a,i)=>a+i.replacement,0),
  }), [items]);

  const save = (data: FurnitureItem[]) => { store.saveFurniture(data); setItems(data); };

  const openAdd = () => {
    setEditing(null);
    setForm({ category: 'Seating', total: 0, good: 0, repair: 0, replacement: 0, lastUpdated: new Date().toISOString().slice(0,10) });
    setErrors([]);
    setShowModal(true);
  };

  const openEdit = (item: FurnitureItem) => {
    setEditing(item);
    setForm({ ...item });
    setErrors([]);
    setShowModal(true);
  };

  const validateForm = (): string[] => {
    const errs: string[] = [];
    const { total = 0, good = 0, repair = 0, replacement = 0 } = form;
    if (!form.name?.trim()) errs.push('Item name is required');
    if (total < 0 || good < 0 || repair < 0 || replacement < 0) errs.push('Values cannot be negative');
    if (good + repair + replacement !== total) errs.push(`Good (${good}) + Repair (${repair}) + Replacement (${replacement}) must equal Total (${total})`);
    return errs;
  };

  const handleSave = () => {
    const errs = validateForm();
    if (errs.length) { setErrors(errs); return; }
    const now = new Date().toISOString().slice(0,10);
    let updated: FurnitureItem[];
    if (editing) {
      updated = items.map(i => i.id === editing.id ? { ...i, ...form, lastUpdated: now } as FurnitureItem : i);
      onToast('Furniture updated successfully');
    } else {
      const newItem: FurnitureItem = { id: `f${Date.now()}`, name: form.name!, category: form.category!, total: form.total!, good: form.good!, repair: form.repair!, replacement: form.replacement!, location: form.location || '', notes: form.notes || '', lastUpdated: now };
      updated = [...items, newItem];
      onToast('Furniture item added');
    }
    save(updated);
    setShowModal(false);
  };

  const handleDelete = (item: FurnitureItem) => {
    save(items.filter(i => i.id !== item.id));
    setDeleteConfirm(null);
    onToast('Item deleted', 'warning');
  };

  const f = (key: keyof FurnitureItem, val: string | number) => {
    setForm(p => ({ ...p, [key]: val }));
    setErrors([]);
  };

  return (
    <div className="page-enter" style={{ padding: 24, flex: 1 }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        <MiniStat label="Total Items" value={totals.total} color="#1A2D7C" bg="#EEF1FF" />
        <MiniStat label="In Good Condition" value={totals.good} color="#16a34a" bg="#f0fdf4" />
        <MiniStat label="Needs Repair" value={totals.repair} color="#d97706" bg="#fffbeb" />
        <MiniStat label="Needs Replacement" value={totals.replacement} color="#C8102E" bg="#fff1f2" />
      </div>

      {/* Header */}
      <div className="section-header">
        <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 18, color: 'var(--brand-navy)' }}>Furniture Inventory</div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Item</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <div className="search-bar" style={{ flex: 1 }}>
          <span>🔍</span>
          <input placeholder="Search furniture..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)' }}>✕</button>}
        </div>
        <select className="form-input" style={{ width: 150 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: 10, border: '1px solid var(--border)', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted-foreground)' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🪑</div>
            <div style={{ fontWeight: 600 }}>No furniture records</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Location</th>
                <th style={{ textAlign: 'center' }}>Total</th>
                <th style={{ textAlign: 'center' }}>Good</th>
                <th style={{ textAlign: 'center' }}>Repair</th>
                <th style={{ textAlign: 'center' }}>Replace</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => {
                const hasIssue = item.repair > 0 || item.replacement > 0;
                return (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.name}</td>
                    <td><span className="badge badge-info">{item.category}</span></td>
                    <td style={{ fontSize: 12.5, color: 'var(--muted-foreground)' }}>{item.location || '—'}</td>
                    <td style={{ textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{item.total}</td>
                    <td style={{ textAlign: 'center' }}><span className="badge badge-success">{item.good}</span></td>
                    <td style={{ textAlign: 'center' }}>{item.repair > 0 ? <span className="badge badge-warning">{item.repair}</span> : <span style={{ color: 'var(--muted-foreground)' }}>0</span>}</td>
                    <td style={{ textAlign: 'center' }}>{item.replacement > 0 ? <span className="badge badge-danger">{item.replacement}</span> : <span style={{ color: 'var(--muted-foreground)' }}>0</span>}</td>
                    <td>{hasIssue ? <span className="badge badge-warning">Attention</span> : <span className="badge badge-success">Good</span>}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(item)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-box" style={{ maxWidth: 500 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, color: 'var(--brand-navy)' }}>
                {editing ? '✏️ Edit Furniture' : '+ Add Furniture'}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>

            {errors.length > 0 && (
              <div style={{ background: '#fff1f2', border: '1px solid #fda4af', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#9f1239' }}>
                {errors.map((e, i) => <div key={i}>⚠ {e}</div>)}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Item Name *</label>
                <input className="form-input" value={form.name || ''} onChange={e => f('name', e.target.value)} placeholder="e.g., Student Chairs" />
              </div>
              <div>
                <label className="form-label">Category</label>
                <select className="form-input" value={form.category || 'Seating'} onChange={e => f('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Location</label>
                <input className="form-input" value={form.location || ''} onChange={e => f('location', e.target.value)} placeholder="Classrooms, Staff Room..." />
              </div>
              <div>
                <label className="form-label">Total Count *</label>
                <input className="form-input" type="number" min="0" value={form.total ?? 0} onChange={e => f('total', Number(e.target.value))} />
              </div>
              <div />
              <div>
                <label className="form-label">Good Condition</label>
                <input className="form-input" type="number" min="0" value={form.good ?? 0} onChange={e => f('good', Number(e.target.value))} />
              </div>
              <div>
                <label className="form-label">Needs Repair</label>
                <input className="form-input" type="number" min="0" value={form.repair ?? 0} onChange={e => f('repair', Number(e.target.value))} />
              </div>
              <div>
                <label className="form-label">Needs Replacement</label>
                <input className="form-input" type="number" min="0" value={form.replacement ?? 0} onChange={e => f('replacement', Number(e.target.value))} />
              </div>
              <div>
                <label className="form-label" style={{ color: (form.good||0)+(form.repair||0)+(form.replacement||0) === (form.total||0) ? '#16a34a' : '#C8102E' }}>
                  Check: {(form.good||0)+(form.repair||0)+(form.replacement||0)} / {form.total||0}
                </label>
                <div style={{ fontSize: 12, padding: '9px 12px', background: 'var(--muted)', borderRadius: 6, color: 'var(--muted-foreground)' }}>
                  Good + Repair + Replace = Total
                </div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Notes</label>
                <input className="form-input" value={form.notes || ''} onChange={e => f('notes', e.target.value)} placeholder="Optional notes..." />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>{editing ? '✓ Update' : '+ Add Item'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 380, textAlign: 'center' }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, marginBottom: 8 }}>Delete Item?</div>
            <div style={{ color: 'var(--muted-foreground)', fontSize: 14, marginBottom: 20 }}>Remove <strong>{deleteConfirm.name}</strong> from inventory?</div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value, color, bg }: { label: string; value: number; color: string; bg: string }) {
  return (
    <div style={{ background: bg, borderRadius: 8, padding: '12px 16px', border: `1px solid ${color}22` }}>
      <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 28, color }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted-foreground)', marginTop: 2 }}>{label}</div>
    </div>
  );
}
