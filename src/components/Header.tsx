import { useState } from 'react';
import type { Page } from '../types';

const pageTitles: Record<Page, string> = {
  login: 'Login',
  dashboard: 'Dashboard',
  students: 'Students',
  furniture: 'Furniture Inventory',
  stationery: 'Stationery Inventory',
  fees: 'Fee Management',
  manage: 'Manage Records',
  settings: 'Settings',
};

interface HeaderProps {
  activePage: Page;
  adminName: string;
  notifCount?: number;
}

export default function Header({ activePage, adminName, notifCount = 3 }: HeaderProps) {
  const [showNotif, setShowNotif] = useState(false);
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-PK', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div className="app-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div>
          <div className="page-title">{pageTitles[activePage]}</div>
          <div style={{ fontSize: 11.5, color: 'var(--muted-foreground)', marginTop: 1 }}>{dateStr}</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* System Status */}
        <div className="system-status">
          <span className="status-dot" />
          Local System
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotif(!showNotif)}
            style={{ width: 36, height: 36, borderRadius: 8, border: '1px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, position: 'relative', transition: 'background 0.15s' }}
          >
            🔔
            {notifCount > 0 && (
              <span style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, borderRadius: '50%', background: 'var(--brand-red)', color: 'white', fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {notifCount}
              </span>
            )}
          </button>
          {showNotif && (
            <div style={{ position: 'absolute', top: 44, right: 0, width: 300, background: 'white', borderRadius: 10, border: '1px solid var(--border)', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', zIndex: 50, overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13, color: 'var(--brand-navy)' }}>Notifications</div>
              {[
                { icon: '⚠️', text: 'Stationery items running low stock', time: '2h ago', color: '#f59e0b' },
                { icon: '💰', text: '3 students have pending fees this month', time: '4h ago', color: '#dc2626' },
                { icon: '🪑', text: '5 chairs need urgent replacement', time: '1d ago', color: '#7c3aed' },
              ].map((n, i) => (
                <div key={i} style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 10, fontSize: 12.5, cursor: 'pointer', transition: 'background 0.1s' }} onMouseEnter={e => (e.currentTarget.style.background = '#fafbff')} onMouseLeave={e => (e.currentTarget.style.background = '')}>
                  <span style={{ fontSize: 18 }}>{n.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: 'var(--foreground)' }}>{n.text}</div>
                    <div style={{ color: 'var(--muted-foreground)', fontSize: 11, marginTop: 2 }}>{n.time}</div>
                  </div>
                </div>
              ))}
              <div style={{ padding: '8px 16px', textAlign: 'center', fontSize: 12, color: 'var(--brand-indigo)', cursor: 'pointer', fontWeight: 500 }} onClick={() => setShowNotif(false)}>
                Mark all as read
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '5px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'white' }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #1A2D7C, #2546A6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700 }}>
            {adminName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--brand-navy)' }}>{adminName}</div>
            <div style={{ fontSize: 10.5, color: 'var(--muted-foreground)' }}>Administrator</div>
          </div>
        </div>
      </div>
    </div>
  );
}
