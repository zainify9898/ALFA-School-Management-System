import { useState, useMemo } from 'react';
import { store } from '../store';
import type { FeeRecord, Student } from '../types';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const YEARS = ['2024','2025','2026'];

interface Props { onToast: (msg: string, type?: 'success'|'error'|'warning') => void; onViewReceipt: (fee: FeeRecord, student: Student) => void; }

export default function FeesPage({ onToast, onViewReceipt }: Props) {
  const [fees, setFees] = useState<FeeRecord[]>(() => store.getFees());
  const [students] = useState<Student[]>(() => store.getStudents());
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [paymentModal, setPaymentModal] = useState<{ fee: FeeRecord; student: Student } | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payNotes, setPayNotes] = useState('');
  const [showAddFee, setShowAddFee] = useState(false);
  const [addForm, setAddForm] = useState<Partial<FeeRecord>>({ month: MONTHS[new Date().getMonth()], year: '2024' });

  const saveFees = (data: FeeRecord[]) => { store.saveFees(data); setFees(data); };

  const enriched = useMemo(() => fees.map(fee => {
    const student = students.find(s => s.id === fee.studentId);
    const payable = fee.monthlyFee + fee.previousDue;
    const remaining = payable - fee.paid;
    const status = remaining <= 0 ? 'Paid' : fee.paid > 0 ? 'Partial' : 'Pending';
    return { fee, student, payable, remaining, status };
  }), [fees, students]);

  const filtered = useMemo(() => enriched.filter(r => {
    if (!r.student) return false;
    const q = search.toLowerCase();
    const mQ = !q || r.student.name.toLowerCase().includes(q) || r.student.studentId.toLowerCase().includes(q);
    const mS = !filterStatus || r.status === filterStatus;
    const mM = !filterMonth || r.fee.month === filterMonth;
    return mQ && mS && mM;
  }), [enriched, search, filterStatus, filterMonth]);

  const totals = useMemo(() => ({
    totalFees: enriched.reduce((a, r) => a + r.payable, 0),
    collected: enriched.reduce((a, r) => a + r.fee.paid, 0),
    pending: enriched.reduce((a, r) => a + (r.remaining > 0 ? r.remaining : 0), 0),
    withDues: enriched.filter(r => r.remaining > 0).length,
  }), [enriched]);

  const openPayment = (fee: FeeRecord, student: Student) => {
    setPaymentModal({ fee, student });
    setPayAmount('');
    setPayNotes('');
  };

  const handlePayment = () => {
    if (!paymentModal) return;
    const amount = parseFloat(payAmount);
    if (isNaN(amount) || amount <= 0) return onToast('Enter a valid amount', 'error');
    const { fee } = paymentModal;
    const payable = fee.monthlyFee + fee.previousDue;
    const newPaid = fee.paid + amount;
    if (newPaid > payable) return onToast(`Amount exceeds payable (Rs. ${payable - fee.paid})`, 'error');

    const receiptNo = store.nextReceiptNo();
    const entry = { amount, date: new Date().toISOString().slice(0,10), receiptNo, notes: payNotes };
    const updated = fees.map(f => f.id === fee.id ? {
      ...f, paid: newPaid, paymentDate: entry.date, receiptNo,
      paymentHistory: [...(f.paymentHistory || []), entry],
    } : f);
    saveFees(updated);
    const updatedFee = updated.find(f => f.id === fee.id)!;
    onToast(`Payment of Rs. ${amount} recorded. Receipt: ${receiptNo}`);
    setPaymentModal(null);
    // Auto-show receipt if fully paid
    const student = students.find(s => s.id === fee.studentId);
    if (student && newPaid >= payable) {
      setTimeout(() => onViewReceipt(updatedFee, student), 400);
    }
  };

  const handleAddFee = () => {
    if (!addForm.studentId) return onToast('Select a student', 'error');
    const student = students.find(s => s.id === addForm.studentId);
    if (!student) return;
    const exists = fees.find(f => f.studentId === addForm.studentId && f.month === addForm.month && f.year === addForm.year);
    if (exists) return onToast('Fee record already exists for this student/month', 'error');
    const newFee: FeeRecord = {
      id: `fee${Date.now()}`, studentId: addForm.studentId, month: addForm.month!, year: addForm.year || '2024',
      monthlyFee: addForm.monthlyFee ?? student.monthlyFee, previousDue: addForm.previousDue ?? 0,
      paid: 0, paymentDate: '', receiptNo: '', notes: addForm.notes || '', paymentHistory: [],
    };
    saveFees([...fees, newFee]);
    onToast('Fee record added');
    setShowAddFee(false);
    setAddForm({ month: MONTHS[new Date().getMonth()], year: '2024' });
  };

  return (
    <div className="page-enter" style={{ padding: 24, flex: 1 }}>
      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        <FeeStatCard label="Total Fees" value={totals.totalFees} color="#1A2D7C" icon="💼" />
        <FeeStatCard label="Collected" value={totals.collected} color="#16a34a" icon="✅" />
        <FeeStatCard label="Pending" value={totals.pending} color="#C8102E" icon="⏳" />
        <div style={{ background: 'white', borderRadius: 8, padding: '12px 16px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 24 }}>👥</div>
          <div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 28, color: '#C8102E' }}>{totals.withDues}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted-foreground)' }}>Students With Dues</div>
          </div>
        </div>
      </div>

      <div className="section-header">
        <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 18, color: 'var(--brand-navy)' }}>Fee Records</div>
        <button className="btn btn-primary" onClick={() => setShowAddFee(true)}>+ Add Fee Record</button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 180 }}>
          <span>🔍</span>
          <input placeholder="Search by student name or ID..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)' }}>✕</button>}
        </div>
        <select className="form-input" style={{ width: 140 }} value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>
          <option value="">All Months</option>
          {MONTHS.map(m => <option key={m}>{m}</option>)}
        </select>
        <select className="form-input" style={{ width: 130 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option>Paid</option>
          <option>Partial</option>
          <option>Pending</option>
        </select>
      </div>

      <div style={{ background: 'white', borderRadius: 10, border: '1px solid var(--border)', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted-foreground)' }}>
            <div style={{ fontSize: 40 }}>💰</div>
            <div style={{ fontWeight: 600, marginTop: 10 }}>No fee records found</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ minWidth: 900 }}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Month</th>
                  <th style={{ textAlign: 'right' }}>Monthly Fee</th>
                  <th style={{ textAlign: 'right' }}>Prev. Due</th>
                  <th style={{ textAlign: 'right' }}>Payable</th>
                  <th style={{ textAlign: 'right' }}>Paid</th>
                  <th style={{ textAlign: 'right' }}>Remaining</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ fee, student, payable, remaining, status }) => {
                  if (!student) return null;
                  return (
                    <tr key={fee.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{student.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono, monospace' }}>{student.studentId}</div>
                      </td>
                      <td>Class {student.class}-{student.section}</td>
                      <td style={{ fontWeight: 500 }}>{fee.month} {fee.year}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace' }}>Rs. {fee.monthlyFee.toLocaleString()}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', color: fee.previousDue > 0 ? '#C8102E' : 'var(--muted-foreground)' }}>
                        {fee.previousDue > 0 ? `Rs. ${fee.previousDue.toLocaleString()}` : '—'}
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>Rs. {payable.toLocaleString()}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', color: '#16a34a', fontWeight: 600 }}>Rs. {fee.paid.toLocaleString()}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', color: remaining > 0 ? '#C8102E' : '#16a34a', fontWeight: 600 }}>
                        {remaining > 0 ? `Rs. ${remaining.toLocaleString()}` : '✓ Clear'}
                      </td>
                      <td>
                        <span className={`badge ${status === 'Paid' ? 'badge-success' : status === 'Partial' ? 'badge-warning' : 'badge-danger'}`}>{status}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 5 }}>
                          {status !== 'Paid' && (
                            <button className="btn btn-success btn-sm" onClick={() => openPayment(fee, student)}>💳 Pay</button>
                          )}
                          <button className="btn btn-secondary btn-sm" onClick={() => onViewReceipt(fee, student)}>🧾</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {paymentModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setPaymentModal(null)}>
          <div className="modal-box" style={{ maxWidth: 460 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, color: 'var(--brand-navy)' }}>💳 Record Payment</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setPaymentModal(null)}>✕</button>
            </div>

            <div style={{ background: 'var(--muted)', borderRadius: 8, padding: '12px 16px', marginBottom: 18 }}>
              <div style={{ fontWeight: 700, color: 'var(--brand-navy)', fontSize: 14 }}>{paymentModal.student.name}</div>
              <div style={{ fontSize: 12, color: 'var(--muted-foreground)', marginTop: 2 }}>Class {paymentModal.student.class} — {paymentModal.fee.month} {paymentModal.fee.year}</div>
            </div>

            {/* Fee Breakdown */}
            <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', marginBottom: 18 }}>
              {[
                { label: 'Monthly Fee', value: paymentModal.fee.monthlyFee },
                { label: 'Previous Due', value: paymentModal.fee.previousDue },
                { label: 'Total Payable', value: paymentModal.fee.monthlyFee + paymentModal.fee.previousDue, bold: true },
                { label: 'Already Paid', value: paymentModal.fee.paid, color: '#16a34a' },
                { label: 'Remaining', value: paymentModal.fee.monthlyFee + paymentModal.fee.previousDue - paymentModal.fee.paid, color: '#C8102E', bold: true },
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 14px', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <span style={{ color: 'var(--muted-foreground)', fontWeight: row.bold ? 600 : 400 }}>{row.label}</span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: row.bold ? 700 : 500, color: row.color || 'var(--foreground)' }}>
                    Rs. {row.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 14 }}>
              <label className="form-label">Payment Amount (Rs.) *</label>
              <input
                className="form-input"
                type="number"
                min="1"
                max={paymentModal.fee.monthlyFee + paymentModal.fee.previousDue - paymentModal.fee.paid}
                value={payAmount}
                onChange={e => setPayAmount(e.target.value)}
                placeholder={`Max: Rs. ${(paymentModal.fee.monthlyFee + paymentModal.fee.previousDue - paymentModal.fee.paid).toLocaleString()}`}
                style={{ fontSize: 16, fontWeight: 700 }}
                autoFocus
              />
              {payAmount && (
                <div style={{ marginTop: 6, fontSize: 12.5, color: 'var(--muted-foreground)' }}>
                  After payment: Remaining = Rs. {Math.max(0, paymentModal.fee.monthlyFee + paymentModal.fee.previousDue - paymentModal.fee.paid - parseFloat(payAmount || '0')).toLocaleString()}
                </div>
              )}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Notes (Optional)</label>
              <input className="form-input" value={payNotes} onChange={e => setPayNotes(e.target.value)} placeholder="Cash, Bank transfer..." />
            </div>

            {/* Payment History */}
            {paymentModal.fee.paymentHistory?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Payment History</div>
                <div style={{ background: 'var(--muted)', borderRadius: 6, padding: '4px 0', maxHeight: 100, overflowY: 'auto' }}>
                  {paymentModal.fee.paymentHistory.map((h, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 12px', fontSize: 12 }}>
                      <span style={{ color: 'var(--muted-foreground)' }}>{h.date} — {h.receiptNo}</span>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: '#16a34a' }}>Rs. {h.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setPaymentModal(null)}>Cancel</button>
              <button className="btn btn-success" onClick={handlePayment}>✅ Record Payment</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Fee Modal */}
      {showAddFee && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAddFee(false)}>
          <div className="modal-box" style={{ maxWidth: 440 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, color: 'var(--brand-navy)' }}>+ Add Fee Record</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddFee(false)}>✕</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Student *</label>
                <select className="form-input" value={addForm.studentId || ''} onChange={e => {
                  const s = students.find(st => st.id === e.target.value);
                  setAddForm(p => ({ ...p, studentId: e.target.value, monthlyFee: s?.monthlyFee }));
                }}>
                  <option value="">Select Student</option>
                  {students.filter(s => s.status === 'Active').map(s => (
                    <option key={s.id} value={s.id}>{s.name} (Class {s.class}-{s.section})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Month</label>
                <select className="form-input" value={addForm.month || ''} onChange={e => setAddForm(p => ({ ...p, month: e.target.value }))}>
                  {MONTHS.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Year</label>
                <select className="form-input" value={addForm.year || '2024'} onChange={e => setAddForm(p => ({ ...p, year: e.target.value }))}>
                  {YEARS.map(y => <option key={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Monthly Fee (Rs.)</label>
                <input className="form-input" type="number" value={addForm.monthlyFee ?? ''} onChange={e => setAddForm(p => ({ ...p, monthlyFee: Number(e.target.value) }))} />
              </div>
              <div>
                <label className="form-label">Previous Due (Rs.)</label>
                <input className="form-input" type="number" min="0" value={addForm.previousDue ?? 0} onChange={e => setAddForm(p => ({ ...p, previousDue: Number(e.target.value) }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowAddFee(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddFee}>+ Add Record</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FeeStatCard({ label, value, color, icon }: { label: string; value: number; color: string; icon: string }) {
  return (
    <div style={{ background: 'white', borderRadius: 8, padding: '12px 16px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 22, color }}>Rs. {value.toLocaleString()}</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted-foreground)' }}>{label}</div>
    </div>
  );
}
