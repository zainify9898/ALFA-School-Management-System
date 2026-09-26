import { useMemo } from 'react';
import { store } from '../store';

export default function DashboardPage() {
  const students = store.getStudents();
  const furniture = store.getFurniture();
  const stationery = store.getStationery();
  const fees = store.getFees();

  const stats = useMemo(() => {
    const activeStudents = students.filter(s => s.status === 'Active').length;
    const totalFurniture = furniture.reduce((a, f) => a + f.total, 0);
    const totalStationery = stationery.reduce((a, s) => a + s.quantity, 0);

    const totalFeesPayable = fees.reduce((a, f) => a + f.monthlyFee + f.previousDue, 0);
    const totalFeesPaid = fees.reduce((a, f) => a + f.paid, 0);
    const pendingFees = totalFeesPayable - totalFeesPaid;

    const studentsWithDues = fees.filter(f => (f.monthlyFee + f.previousDue - f.paid) > 0).length;
    const lowStockItems = stationery.filter(s => s.quantity < s.minimumStock).length;
    const needsRepair = furniture.reduce((a, f) => a + f.repair, 0);
    const needsReplacement = furniture.reduce((a, f) => a + f.replacement, 0);

    return { activeStudents, totalFurniture, totalStationery, pendingFees, totalFeesPaid, totalFeesPayable, studentsWithDues, lowStockItems, needsRepair, needsReplacement };
  }, [students, furniture, stationery, fees]);

  // Class distribution
  const classData = useMemo(() => {
    const counts: Record<string, number> = {};
    students.filter(s => s.status === 'Active').forEach(s => {
      counts[`Class ${s.class}`] = (counts[`Class ${s.class}`] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]));
  }, [students]);

  const maxClassCount = Math.max(...classData.map(([, c]) => c), 1);

  return (
    <div className="page-enter" style={{ padding: '24px', flex: 1 }}>
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard icon="🎓" label="Active Students" value={stats.activeStudents} sub={`of ${students.length} total`} color="#1A2D7C" bg="#EEF1FF" />
        <StatCard icon="🪑" label="Furniture Items" value={stats.totalFurniture} sub={`${stats.needsRepair} repair, ${stats.needsReplacement} replace`} color="#0891b2" bg="#ecfeff" />
        <StatCard icon="✏️" label="Stationery Units" value={stats.totalStationery} sub={`${stats.lowStockItems} low stock items`} color="#7c3aed" bg="#f5f3ff" />
        <StatCard icon="💰" label="Pending Fees" value={`Rs. ${stats.pendingFees.toLocaleString()}`} sub={`${stats.studentsWithDues} students with dues`} color="#C8102E" bg="#fff1f2" accent />
      </div>

      {/* Alerts */}
      {(stats.studentsWithDues > 0 || stats.lowStockItems > 0 || stats.needsReplacement > 0) && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 14, color: 'var(--brand-navy)', marginBottom: 10, letterSpacing: 0.5 }}>⚡ ATTENTION REQUIRED</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {stats.studentsWithDues > 0 && (
              <div className="alert-card alert-danger">
                <span style={{ fontSize: 18 }}>💰</span>
                <div>
                  <strong>{stats.studentsWithDues} student{stats.studentsWithDues > 1 ? 's' : ''} have pending fees</strong> — Total pending: <strong>Rs. {stats.pendingFees.toLocaleString()}</strong>
                </div>
              </div>
            )}
            {stats.lowStockItems > 0 && (
              <div className="alert-card alert-warning">
                <span style={{ fontSize: 18 }}>⚠️</span>
                <div>
                  <strong>{stats.lowStockItems} stationery item{stats.lowStockItems > 1 ? 's' : ''} are below minimum stock</strong> — Reorder needed
                </div>
              </div>
            )}
            {stats.needsReplacement > 0 && (
              <div className="alert-card alert-info">
                <span style={{ fontSize: 18 }}>🪑</span>
                <div>
                  <strong>{stats.needsReplacement} furniture piece{stats.needsReplacement > 1 ? 's' : ''} need replacement</strong> — {stats.needsRepair} need repair
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Fee Overview */}
        <div className="stat-card">
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 15, color: 'var(--brand-navy)', marginBottom: 16 }}>💰 Fee Overview</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <FeeBar label="Total Payable" value={stats.totalFeesPayable} max={stats.totalFeesPayable} color="#1A2D7C" />
            <FeeBar label="Collected" value={stats.totalFeesPaid} max={stats.totalFeesPayable} color="#16a34a" />
            <FeeBar label="Pending" value={stats.pendingFees} max={stats.totalFeesPayable} color="#C8102E" />
          </div>
          <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
            <div style={{ flex: 1, background: '#f0fdf4', borderRadius: 8, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 600, marginBottom: 2 }}>COLLECTED</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#166534', fontFamily: "'Outfit', sans-serif" }}>Rs. {stats.totalFeesPaid.toLocaleString()}</div>
            </div>
            <div style={{ flex: 1, background: '#fff1f2', borderRadius: 8, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: '#C8102E', fontWeight: 600, marginBottom: 2 }}>PENDING</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#9f1239', fontFamily: "'Outfit', sans-serif" }}>Rs. {stats.pendingFees.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Student Distribution */}
        <div className="stat-card">
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 15, color: 'var(--brand-navy)', marginBottom: 16 }}>🎓 Students by Class</div>
          {classData.length === 0 ? (
            <div style={{ color: 'var(--muted-foreground)', fontSize: 13, textAlign: 'center', padding: 20 }}>No student data</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {classData.map(([cls, count]) => (
                <div key={cls} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 70, fontSize: 12, fontWeight: 600, color: 'var(--muted-foreground)', fontFamily: 'JetBrains Mono, monospace' }}>{cls}</div>
                  <div style={{ flex: 1 }}>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${(count / maxClassCount) * 100}%`, background: 'linear-gradient(90deg, #1A2D7C, #2546A6)' }} />
                    </div>
                  </div>
                  <div style={{ width: 24, fontSize: 12, fontWeight: 700, color: 'var(--brand-navy)', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace' }}>{count}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Inventory Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Furniture Status */}
        <div className="stat-card">
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 15, color: 'var(--brand-navy)', marginBottom: 14 }}>🪑 Furniture Status</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {furniture.slice(0, 4).map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--muted)', borderRadius: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--foreground)' }}>{item.name}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="badge badge-success">{item.good} Good</span>
                  {item.repair > 0 && <span className="badge badge-warning">{item.repair} Repair</span>}
                  {item.replacement > 0 && <span className="badge badge-danger">{item.replacement} Replace</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Fee Activity */}
        <div className="stat-card">
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 15, color: 'var(--brand-navy)', marginBottom: 14 }}>📋 Fee Status Overview</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {fees.map(fee => {
              const student = students.find(s => s.id === fee.studentId);
              if (!student) return null;
              const payable = fee.monthlyFee + fee.previousDue;
              const remaining = payable - fee.paid;
              const status = remaining === 0 ? 'Paid' : fee.paid > 0 ? 'Partial' : 'Pending';
              return (
                <div key={fee.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', background: 'var(--muted)', borderRadius: 6 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--foreground)' }}>{student.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted-foreground)' }}>Class {student.class} — {fee.month}</div>
                  </div>
                  <span className={`badge ${status === 'Paid' ? 'badge-success' : status === 'Partial' ? 'badge-warning' : 'badge-danger'}`}>{status}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color, bg, accent }: { icon: string; label: string; value: string | number; sub: string; color: string; bg: string; accent?: boolean }) {
  return (
    <div className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{icon}</div>
        {accent && <span className="badge badge-danger" style={{ fontSize: 10 }}>Attention</span>}
      </div>
      <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: typeof value === 'string' ? 20 : 32, color, lineHeight: 1, marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--foreground)', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 11.5, color: 'var(--muted-foreground)' }}>{sub}</div>
    </div>
  );
}

function FeeBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 90, fontSize: 12, color: 'var(--muted-foreground)', fontWeight: 500 }}>{label}</div>
      <div style={{ flex: 1 }}>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
        </div>
      </div>
      <div style={{ width: 80, fontSize: 12, fontWeight: 600, color, textAlign: 'right', fontFamily: 'JetBrains Mono, monospace' }}>Rs. {value.toLocaleString()}</div>
    </div>
  );
}
