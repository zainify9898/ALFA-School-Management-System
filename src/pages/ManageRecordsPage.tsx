import { store } from '../store';
import type { Page } from '../types';

interface Props { onNavigate: (page: Page) => void; }

export default function ManageRecordsPage({ onNavigate }: Props) {
  const students = store.getStudents();
  const furniture = store.getFurniture();
  const stationery = store.getStationery();
  const fees = store.getFees();

  const feeStats = fees.reduce((a, f) => {
    const rem = f.monthlyFee + f.previousDue - f.paid;
    return { total: a.total + 1, pending: a.pending + (rem > 0 ? 1 : 0), collected: a.collected + f.paid };
  }, { total: 0, pending: 0, collected: 0 });

  const cards = [
    {
      title: 'Students',
      icon: '🎓',
      page: 'students' as Page,
      color: '#1A2D7C',
      bg: '#EEF1FF',
      stats: [
        { label: 'Total Students', value: students.length },
        { label: 'Active', value: students.filter(s=>s.status==='Active').length },
        { label: 'Left / Inactive', value: students.filter(s=>s.status==='Left').length },
      ],
      actions: ['Add Student', 'Search & Filter', 'View All', 'Edit / Delete'],
    },
    {
      title: 'Furniture',
      icon: '🪑',
      page: 'furniture' as Page,
      color: '#0891b2',
      bg: '#ecfeff',
      stats: [
        { label: 'Total Items', value: furniture.reduce((a,f)=>a+f.total,0) },
        { label: 'Good Condition', value: furniture.reduce((a,f)=>a+f.good,0) },
        { label: 'Needs Attention', value: furniture.reduce((a,f)=>a+f.repair+f.replacement,0) },
      ],
      actions: ['Add Item', 'Search Inventory', 'Track Condition', 'Manage Stock'],
    },
    {
      title: 'Stationery',
      icon: '✏️',
      page: 'stationery' as Page,
      color: '#7c3aed',
      bg: '#f5f3ff',
      stats: [
        { label: 'Total Units', value: stationery.reduce((a,s)=>a+s.quantity,0) },
        { label: 'Item Types', value: stationery.length },
        { label: 'Low Stock', value: stationery.filter(s=>s.quantity<s.minimumStock).length },
      ],
      actions: ['Add Item', 'Check Stock', 'Low Stock Alert', 'Update Quantities'],
    },
    {
      title: 'Fee Records',
      icon: '💰',
      page: 'fees' as Page,
      color: '#C8102E',
      bg: '#fff1f2',
      stats: [
        { label: 'Total Records', value: feeStats.total },
        { label: 'Pending Payments', value: feeStats.pending },
        { label: 'Collected (Rs.)', value: feeStats.collected },
      ],
      actions: ['Add Fee Record', 'Record Payment', 'View Receipts', 'Search / Filter'],
    },
  ];

  return (
    <div className="page-enter" style={{ padding: 24, flex: 1 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 18, color: 'var(--brand-navy)', marginBottom: 6 }}>
          Manage Records
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted-foreground)' }}>
          Quick access to all school management modules. View, add, edit and delete records from here.
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
        {cards.map(card => (
          <div
            key={card.page}
            className="stat-card"
            style={{ cursor: 'pointer', borderTop: `4px solid ${card.color}`, transition: 'all 0.2s ease' }}
            onClick={() => onNavigate(card.page)}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = ''; (e.currentTarget as HTMLDivElement).style.boxShadow = ''; }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 52, height: 52, borderRadius: 12, background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>{card.icon}</div>
                <div>
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, color: card.color }}>{card.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted-foreground)', marginTop: 1 }}>{card.stats[0].label}: <strong>{card.stats[0].value.toLocaleString()}</strong></div>
                </div>
              </div>
              <span style={{ fontSize: 18, color: card.color, opacity: 0.5 }}>→</span>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {card.stats.map(stat => (
                <div key={stat.label} style={{ flex: 1, background: card.bg, borderRadius: 6, padding: '8px 10px', textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 20, color: card.color }}>{typeof stat.value === 'number' && stat.label.includes('Rs.') ? `${stat.value.toLocaleString()}` : stat.value.toLocaleString()}</div>
                  <div style={{ fontSize: 10, color: 'var(--muted-foreground)', fontWeight: 600, marginTop: 1 }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Action Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {card.actions.map(action => (
                <span key={action} style={{ fontSize: 11, padding: '3px 9px', borderRadius: 20, background: card.bg, color: card.color, fontWeight: 600, border: `1px solid ${card.color}22` }}>
                  {action}
                </span>
              ))}
            </div>

            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, fontSize: 12.5, color: card.color, fontWeight: 600 }}>
              Open Module →
            </div>
          </div>
        ))}
      </div>

      {/* Quick Summary */}
      <div style={{ marginTop: 24, background: 'white', borderRadius: 10, border: '1px solid var(--border)', padding: 20 }}>
        <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 15, color: 'var(--brand-navy)', marginBottom: 14 }}>📊 System Summary</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          <SummaryItem label="Total Students" value={students.length} icon="🎓" />
          <SummaryItem label="Active Students" value={students.filter(s=>s.status==='Active').length} icon="✅" />
          <SummaryItem label="Low Stock Alerts" value={stationery.filter(s=>s.quantity<s.minimumStock).length} icon="⚠️" />
          <SummaryItem label="Pending Fee Records" value={feeStats.pending} icon="💰" />
        </div>
      </div>
    </div>
  );
}

function SummaryItem({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{icon}</div>
      <div>
        <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 20, color: 'var(--brand-navy)' }}>{value}</div>
        <div style={{ fontSize: 11.5, color: 'var(--muted-foreground)', fontWeight: 500 }}>{label}</div>
      </div>
    </div>
  );
}
