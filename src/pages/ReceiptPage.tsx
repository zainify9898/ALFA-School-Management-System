import { useRef } from 'react';
import Logo from '../components/Logo';
import type { FeeRecord, Student } from '../types';

interface Props {
  fee: FeeRecord;
  student: Student;
  onClose: () => void;
  schoolName: string;
  schoolAddress: string;
  schoolPhone: string;
}

export default function ReceiptPage({ fee, student, onClose, schoolName, schoolAddress, schoolPhone }: Props) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const payable = fee.monthlyFee + fee.previousDue;
  const remaining = payable - fee.paid;
  const status = remaining <= 0 ? 'PAID' : fee.paid > 0 ? 'PARTIAL' : 'PENDING';
  const printDate = new Date().toLocaleDateString('en-PK', { day: '2-digit', month: 'long', year: 'numeric' });

  const handlePrint = () => window.print();

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16 }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: '#f3f4f6', borderRadius: 12, maxHeight: '95vh', overflowY: 'auto', width: '100%', maxWidth: 640 }}>
        {/* Controls */}
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', background: 'var(--brand-navy)' }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, color: 'white', fontSize: 14 }}>🧾 Fee Receipt — {fee.receiptNo || 'DRAFT'}</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={handlePrint}>🖨 Print</button>
            <button className="btn btn-ghost btn-sm" style={{ color: 'rgba(255,255,255,0.7)' }} onClick={onClose}>✕ Close</button>
          </div>
        </div>

        {/* Receipt Paper */}
        <div ref={receiptRef} className="receipt-paper" style={{ background: 'white', margin: '16px', borderRadius: 8, padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', fontFamily: "'Inter', sans-serif" }}>
          {/* Header */}
          <div style={{ borderBottom: '3px solid #1A2D7C', paddingBottom: 20, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Logo size="md" variant="full" />

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 900, color: '#1A2D7C', letterSpacing: 1 }}>FEE RECEIPT</div>
                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                  <div>{schoolAddress}</div>
                  <div>📞 {schoolPhone}</div>
                </div>
              </div>
            </div>
            <div style={{ marginTop: 16, height: 3, background: 'linear-gradient(90deg, #1A2D7C, #C8102E, #F5A623)', borderRadius: 2 }} />
          </div>

          {/* Receipt Meta */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, background: '#F0F2F8', padding: '10px 16px', borderRadius: 6 }}>
            <div>
              <div style={{ fontSize: 10.5, color: '#6B7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Receipt No.</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 14, color: '#1A2D7C' }}>{fee.receiptNo || 'DRAFT'}</div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: '#6B7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Date</div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{fee.paymentDate || printDate}</div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: '#6B7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Status</div>
              <div style={{
                display: 'inline-block', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
                background: status === 'PAID' ? '#dcfce7' : status === 'PARTIAL' ? '#fef9c3' : '#fee2e2',
                color: status === 'PAID' ? '#166534' : status === 'PARTIAL' ? '#854d0e' : '#991b1b',
              }}>● {status}</div>
            </div>
          </div>

          {/* Student Details */}
          <div style={{ marginBottom: 20, padding: '14px 16px', border: '1px solid #E5E7EB', borderRadius: 8 }}>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>Student Information</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <ReceiptField label="Student Name" value={student.name} />
              <ReceiptField label="Student ID" value={student.studentId} mono />
              <ReceiptField label="Class / Section" value={`Class ${student.class} — Section ${student.section}`} />
              <ReceiptField label="Roll No." value={student.rollNo || '—'} />
              <ReceiptField label="Father/Guardian" value={student.parentName || '—'} />
              <ReceiptField label="Fee Month" value={`${fee.month} ${fee.year}`} />
            </div>
          </div>

          {/* Fee Breakdown */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>Fee Details</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#F0F2F8' }}>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase' }}>Description</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right', fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #E5E7EB' }}>
                  <td style={{ padding: '9px 12px' }}>Monthly Tuition Fee — {fee.month} {fee.year}</td>
                  <td style={{ padding: '9px 12px', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace' }}>Rs. {fee.monthlyFee.toLocaleString()}</td>
                </tr>
                {fee.previousDue > 0 && (
                  <tr style={{ borderBottom: '1px solid #E5E7EB' }}>
                    <td style={{ padding: '9px 12px', color: '#C8102E' }}>Previous Arrears / Outstanding Due</td>
                    <td style={{ padding: '9px 12px', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', color: '#C8102E' }}>Rs. {fee.previousDue.toLocaleString()}</td>
                  </tr>
                )}
                <tr style={{ background: '#F0F2F8', borderTop: '2px solid #1A2D7C' }}>
                  <td style={{ padding: '9px 12px', fontWeight: 700, color: '#1A2D7C' }}>Total Payable</td>
                  <td style={{ padding: '9px 12px', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: '#1A2D7C' }}>Rs. {payable.toLocaleString()}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E5E7EB' }}>
                  <td style={{ padding: '9px 12px', color: '#166534', fontWeight: 600 }}>Amount Paid</td>
                  <td style={{ padding: '9px 12px', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', color: '#166534', fontWeight: 700 }}>Rs. {fee.paid.toLocaleString()}</td>
                </tr>
                <tr style={{ background: remaining > 0 ? '#fff1f2' : '#f0fdf4' }}>
                  <td style={{ padding: '9px 12px', fontWeight: 700, color: remaining > 0 ? '#C8102E' : '#166534' }}>Balance Remaining</td>
                  <td style={{ padding: '9px 12px', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontWeight: 800, fontSize: 15, color: remaining > 0 ? '#C8102E' : '#166534' }}>
                    {remaining > 0 ? `Rs. ${remaining.toLocaleString()}` : '✓ CLEAR'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Payment History */}
          {fee.paymentHistory?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Payment History</div>
              {fee.paymentHistory.map((h, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 12px', background: '#f9fafb', borderRadius: 4, marginBottom: 4, fontSize: 12 }}>
                  <span style={{ color: '#6B7280' }}>{h.date} — {h.receiptNo} {h.notes && `(${h.notes})`}</span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: '#166534' }}>Rs. {h.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}

          {/* Signature */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, paddingTop: 20, borderTop: '1px dashed #D1D5DB' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 140, borderBottom: '1px solid #374151', paddingBottom: 4, marginBottom: 6 }} />
              <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Accountant Signature</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 140, borderBottom: '1px solid #374151', paddingBottom: 4, marginBottom: 6 }} />
              <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Principal Signature & Stamp</div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ marginTop: 20, textAlign: 'center', fontSize: 10.5, color: '#9CA3AF', paddingTop: 12, borderTop: '1px solid #F3F4F6' }}>
            <div>This is a computer-generated receipt. Valid without signature if printed from the school management system.</div>
            <div style={{ marginTop: 2 }}>🔒 ALFA School Management System — Local Offline System</div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          .receipt-paper,
          .receipt-paper * { visibility: visible !important; }
          .receipt-paper {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 28px !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            background: white !important;
          }
        }
      `}</style>
    </div>
  );
}

function ReceiptField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#1F2937', fontFamily: mono ? 'JetBrains Mono, monospace' : undefined }}>{value}</div>
    </div>
  );
}
