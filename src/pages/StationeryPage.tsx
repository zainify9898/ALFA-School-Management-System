import { useState, useMemo } from 'react';
import { store } from '../store';
import type { StationeryItem } from '../types';

const CATEGORIES = ['Books', 'Pens', 'Pencils', 'Paper', 'Files', 'Markers', 'Art Supplies', 'Other'];
const TYPES: Record<string, string[]> = {
  Books: ['Notebooks', 'Registers', 'Exercise Books', 'Copy Books'],
  Pens: ['Ballpoint', 'Gel', 'Fountain', 'Marker'],
  Pencils: ['HB', '2B', 'Colored', 'Mechanical'],
  Paper: ['White 80gsm', 'White 70gsm', 'Colored', 'Graph'],
  Files: ['Hard Cover', 'Soft Cover', 'Ring Binder', 'Folder'],
  Markers: ['Whiteboard', 'Permanent', 'Highlighter'],
  'Art Supplies': ['Paints', 'Brushes', 'Crayons', 'Pastels'],
  Other: ['Other'],
};

interface Props { onToast: (msg: string, type?: 'success'|'error'|'warning') => void; }

export default function StationeryPage({ onToast }: Props) {
  const [items, setItems] = useState<StationeryItem[]>(() => store.getStationery());
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterStock, setFilterStock] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<StationeryItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<StationeryItem | null>(null);
  const [form, setForm] = useState<Partial<StationeryItem>>({});

  const filtered = useMemo(() => items.filter(i => {
    const q = search.toLowerCase();
    const mQ = !q || i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
    const mC = !filterCat || i.category === filterCat;
    const isLow = i.quantity < i.minimumStock;
    const mS = !filterStock || (filterStock === 'low' ? isLow : !isLow);
    return mQ && mC && mS;
  }), [items, search, filterCat, filterStock]);

  const stats = useMemo(() => ({
    total: items.reduce((a, i) => a + i.quantity, 0),
    lowStock: items.filter(i => i.quantity < i.minimumStock).length,
    categories: new Set(items.map(i => i.category)).size,
  }), [items]);

  const save = (data: StationeryItem[]) => { store.saveStationery(data); setItems(data); };

  const openAdd = () => {
    setEditing(null);
    setForm({ category: 'Books', type: 'Notebooks', quantity: 0, minimumStock: 10, lastUpdated: new Date().toISOString().slice(0,10) });
    setShowModal(true);
  };

  const openEdit = (item: StationeryItem) => {
    setEditing(item);
    setForm({ ...item });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name?.trim()) return onToast('Item name is required', 'error');
    if ((form.quantity ?? 0) < 0) return onToast('Quantity cannot be negative', 'error');
    const now = new Date().toISOString().slice(0,10);
    let updated: StationeryItem[];
    if (editing) {
      updated = items.map(i => i.id === editing.id ? { ...i, ...form, lastUpdated: now } as StationeryItem : i);
      onToast('Item updated');
    } else {
      const newItem: StationeryItem = {
        id: `st${Date.now()}`,
        name: form.name!,
        category: form.category!,
        type: form.type || '',
        quantity: form.quantity ?? 0,
        minimumStock: form.minimumStock ?? 10,
        notes: form.notes || '',
        lastUpdated: now,
      };
      updated = [...items, newItem];
      onToast('Item added');
    }
    save(updated);
    setShowModal(false);
  };

  const f = (key: keyof StationeryItem, val: string | number) => setForm(p => ({ ...p, [key]: val }));
  const typeOptions = TYPES[form.category || 'Books'] || ['Other'];

  return (
    <div className="page-enter" style={{ padding: 24, flex: 1 }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 20 }}>
        <div style={{ background: '#EEF1FF', borderRadius: 8, padding: '12px 16px', border: '1px solid #c7d0f8' }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 28, color: '#1A2D7C' }}>{stats.total}</div>
          <div style={{ fontSize: 12, color: 'var(--muted-foreground)', fontWeight: 600 }}>Total Units in Stock</div>
        </div>
        <div style={{ background: '#fff1f2', borderRadius: 8, padding: '12px 16px', border: '1px solid #fca5a5' }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 28, color: '#C8102E' }}>{stats.lowStock}</div>
          <div style={{ fontSize: 12, color: 'var(--muted-foreground)', fontWeight: 600 }}>Low Stock Alerts</div>
        </div>
        <div style={{ background: '#f0fdf4', borderRadius: 8, padding: '12px 16px', border: '1px solid #86efac' }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 28, color: '#16a34a' }}>{stats.categories}</div>
          <div style={{ fontSize: 12, color: 'var(--muted-foreground)', fontWeight: 600 }}>Categories</div>
        </div>
      </div>

      <div className="section-header">
        <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 18, color: 'var(--brand-navy)' }}>Stationery Inventory</div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Item</button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <div className="search-bar" style={{ flex: 1 }}>
          <span>🔍</span>
          <input placeholder="Search stationery..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)' }}>✕</button>}
        </div>
        <select className="form-input" style={{ width: 140 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="form-input" style={{ width: 130 }} value={filterStock} onChange={e => setFilterStock(e.target.value)}>
          <option value="">All Stock</option>
          <option value="low">Low Stock Only</option>
          <option value="ok">Adequate Stock</option>
        </select>
      </div>

      <div style={{ background: 'white', borderRadius: 10, border: '1px solid var(--border)', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted-foreground)' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>✏️</div>
            <div style={{ fontWeight: 600 }}>No stationery items found</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Type</th>
                <th style={{ textAlign: 'center' }}>Quantity</th>
                <th style={{ textAlign: 'center' }}>Min. Stock</th>
                <th>Stock Status</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => {
                const isLow = item.quantity < item.minimumStock;
                const pct = item.minimumStock > 0 ? Math.min((item.quantity / item.minimumStock) * 100, 200) : 100;
                return (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.name}</td>
                    <td><span className="badge badge-info">{item.category}</span></td>
                    <td style={{ fontSize: 12.5, color: 'var(--muted-foreground)' }}>{item.type}</td>
                    <td style={{ textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: isLow ? '#C8102E' : 'var(--foreground)' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--muted-foreground)' }}>{item.minimumStock}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {isLow ? (
                          <span className="badge badge-danger" style={{ fontSize: 10.5, letterSpacing: 0.5 }}>⚠ LOW STOCK</span>
                        ) : (
                          <span className="badge badge-success">Adequate</span>
                        )}
                        <div style={{ width: 80 }}>
                          <div className="progress-bar" style={{ height: 4 }}>
                            <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%`, background: isLow ? '#C8102E' : '#16a34a' }} />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono, monospace' }}>{item.lastUpdated}</td>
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
          <div className="modal-box" style={{ maxWidth: 480 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, color: 'var(--brand-navy)' }}>
                {editing ? '✏️ Edit Item' : '+ Add Stationery'}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Item Name *</label>
                <input className="form-input" value={form.name || ''} onChange={e => f('name', e.target.value)} placeholder="e.g., Notebooks (A4)" />
              </div>
              <div>
                <label className="form-label">Category</label>
                <select className="form-input" value={form.category || 'Books'} onChange={e => { f('category', e.target.value); f('type', TYPES[e.target.value]?.[0] || ''); }}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Type</label>
                <select className="form-input" value={form.type || ''} onChange={e => f('type', e.target.value)}>
                  {typeOptions.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Quantity</label>
                <input className="form-input" type="number" min="0" value={form.quantity ?? 0} onChange={e => f('quantity', Number(e.target.value))} />
              </div>
              <div>
                <label className="form-label">Minimum Stock Level</label>
                <input className="form-input" type="number" min="0" value={form.minimumStock ?? 10} onChange={e => f('minimumStock', Number(e.target.value))} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Notes</label>
                <input className="form-input" value={form.notes || ''} onChange={e => f('notes', e.target.value)} placeholder="Optional notes..." />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>{editing ? '✓ Update' : '+ Add'}</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 380, textAlign: 'center' }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, marginBottom: 8 }}>Delete Item?</div>
            <div style={{ color: 'var(--muted-foreground)', fontSize: 14, marginBottom: 20 }}>Remove <strong>{deleteConfirm.name}</strong>?</div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => { save(items.filter(i => i.id !== deleteConfirm.id)); setDeleteConfirm(null); onToast('Item deleted', 'warning'); }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
