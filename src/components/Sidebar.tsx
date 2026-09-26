import Logo from './Logo';
import type { Page } from '../types';

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const navItems: { id: Page; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '⊞' },
  { id: 'students', label: 'Students', icon: '🎓' },
  { id: 'furniture', label: 'Furniture', icon: '🪑' },
  { id: 'stationery', label: 'Stationery', icon: '✏️' },
  { id: 'fees', label: 'Fees', icon: '💰' },
  { id: 'manage', label: 'Manage Records', icon: '📋' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <div className="sidebar">
      {/* Logo Area */}
      <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <Logo size="sm" variant="sidebar" />
      </div>

      {/* System Status */}
      <div style={{ padding: '10px 16px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10, fontFamily: 'JetBrains Mono, monospace', color: '#4ade80', background: 'rgba(74,222,128,0.1)', padding: '3px 8px', borderRadius: 20, border: '1px solid rgba(74,222,128,0.2)' }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#4ade80', display: 'inline-block', animation: 'pulse 2s infinite' }} />
          Local System
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span style={{ fontSize: 15, width: 20, textAlign: 'center' }}>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Bottom: Logout */}
      <div style={{ padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <button
          className="sidebar-nav-item logout"
          onClick={() => onNavigate('login')}
          style={{ width: 'calc(100% - 16px)' }}
        >
          <span style={{ fontSize: 15, width: 20, textAlign: 'center' }}>⬅</span>
          <span>Logout</span>
        </button>
        <div style={{ padding: '8px 16px 4px', fontSize: 10, color: 'rgba(255,255,255,0.25)', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1.5 }}>
          <div>ALFA School v1.0</div>
          <div>© 2024 Alfa Schools</div>
        </div>
      </div>
    </div>
  );
}
