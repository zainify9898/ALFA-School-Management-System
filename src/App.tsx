import { useState, useCallback, useEffect } from 'react';
import type { Page, Toast, FeeRecord, Student } from './types';
import { store } from './store';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StudentsPage from './pages/StudentsPage';
import FurniturePage from './pages/FurniturePage';
import StationeryPage from './pages/StationeryPage';
import FeesPage from './pages/FeesPage';
import ReceiptPage from './pages/ReceiptPage';
import ManageRecordsPage from './pages/ManageRecordsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [page, setPage] = useState<Page>('login');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [settings, setSettings] = useState(() => store.getSettings());
  const [receipt, setReceipt] = useState<{ fee: FeeRecord; student: Student } | null>(null);
  const [renderKey, setRenderKey] = useState(0);

  const addToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = `toast_${Date.now()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  const navigate = useCallback((target: Page) => {
    if (target === 'login') {
      setPage('login');
    } else {
      setPage(target);
      setRenderKey(k => k + 1);
    }
  }, []);

  const handleLoginSuccess = () => {
    setPage('dashboard');
    setRenderKey(k => k + 1);
  };

  const handleViewReceipt = (fee: FeeRecord, student: Student) => {
    setReceipt({ fee, student });
  };

  if (page === 'login') {
    return <LoginPage onSuccess={handleLoginSuccess} />;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--background)' }}>
      <Sidebar activePage={page} onNavigate={navigate} />

      <div className="main-content">
        <Header activePage={page} adminName={settings.adminName} notifCount={3} />

        <div style={{ flex: 1, overflow: 'auto' }} key={renderKey}>
          {page === 'dashboard' && <DashboardPage />}
          {page === 'students' && <StudentsPage onToast={addToast} />}
          {page === 'furniture' && <FurniturePage onToast={addToast} />}
          {page === 'stationery' && <StationeryPage onToast={addToast} />}
          {page === 'fees' && <FeesPage onToast={addToast} onViewReceipt={handleViewReceipt} />}
          {page === 'manage' && <ManageRecordsPage onNavigate={navigate} />}
          {page === 'settings' && <SettingsPage onToast={addToast} onSettingsChange={setSettings} />}
        </div>
      </div>

      {/* Receipt Overlay */}
      {receipt && (
        <ReceiptPage
          fee={receipt.fee}
          student={receipt.student}
          onClose={() => setReceipt(null)}
          schoolName={settings.schoolName}
          schoolAddress={settings.schoolAddress}
          schoolPhone={settings.schoolPhone}
        />
      )}

      {/* Toasts */}
      <div style={{ position: 'fixed', bottom: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 300 }}>
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`toast toast-${toast.type}`}
            onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
            style={{ cursor: 'pointer', minWidth: 280, maxWidth: 380 }}
          >
            <span style={{ fontSize: 16 }}>
              {toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : '⚠️'}
            </span>
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}
