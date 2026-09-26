import { useState } from 'react';
import { store } from '../store';
import type { AdminSettings } from '../types';

interface Props { onToast: (msg: string, type?: 'success'|'error'|'warning') => void; onSettingsChange: (s: AdminSettings) => void; }

export default function SettingsPage({ onToast, onSettingsChange }: Props) {
  const [settings, setSettings] = useState<AdminSettings>(() => store.getSettings());
  const [activeTab, setActiveTab] = useState<'admin' | 'school' | 'password' | 'system'>('admin');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [currentPass, setCurrentPass] = useState('');

  const update = (key: keyof AdminSettings, value: string) => setSettings(p => ({ ...p, [key]: value }));

  const saveSettings = () => {
    store.saveSettings(settings);
    onSettingsChange(settings);
    onToast('Settings saved successfully');
  };

  const changePassword = () => {
    if (currentPass !== settings.currentPassword) return onToast('Current password is incorrect', 'error');
    if (newPass.length < 6) return onToast('New password must be at least 6 characters', 'error');
    if (newPass !== confirmPass) return onToast('Passwords do not match', 'error');
    const updated = { ...settings, currentPassword: newPass };
    setSettings(updated);
    store.saveSettings(updated);
    onSettingsChange(updated);
    setCurrentPass(''); setNewPass(''); setConfirmPass('');
    onToast('Password changed successfully');
  };

  const clearData = (type: string) => {
    if (!confirm(`Are you sure you want to clear all ${type} data? This cannot be undone.`)) return;
    if (type === 'students') { store.saveStudents([]); onToast('Student records cleared', 'warning'); }
    if (type === 'furniture') { store.saveFurniture([]); onToast('Furniture records cleared', 'warning'); }
    if (type === 'stationery') { store.saveStationery([]); onToast('Stationery records cleared', 'warning'); }
    if (type === 'fees') { store.saveFees([]); onToast('Fee records cleared', 'warning'); }
  };

  const tabs = [
    { id: 'admin', label: '👤 Admin', title: 'Administrator Profile' },
    { id: 'school', label: '🏫 School', title: 'School Information' },
    { id: 'password', label: '🔒 Password', title: 'Change Password' },
    { id: 'system', label: '💾 System', title: 'System & Database' },
  ] as const;

  return (
    <div className="page-enter" style={{ padding: 24, flex: 1 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20, alignItems: 'start' }}>
        {/* Sidebar Tabs */}
        <div style={{ background: 'white', borderRadius: 10, border: '1px solid var(--border)', overflow: 'hidden' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                width: '100%', padding: '12px 16px', textAlign: 'left', border: 'none', cursor: 'pointer',
                fontFamily: "'Inter', sans-serif", fontSize: 13.5, fontWeight: activeTab === tab.id ? 600 : 400,
                background: activeTab === tab.id ? 'var(--secondary)' : 'white',
                color: activeTab === tab.id ? 'var(--brand-indigo)' : 'var(--foreground)',
                borderLeft: `3px solid ${activeTab === tab.id ? 'var(--brand-indigo)' : 'transparent'}`,
                borderBottom: '1px solid var(--border)',
                transition: 'all 0.15s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ background: 'white', borderRadius: 10, border: '1px solid var(--border)', padding: 24 }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 17, color: 'var(--brand-navy)', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
            {tabs.find(t => t.id === activeTab)?.title}
          </div>

          {activeTab === 'admin' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, padding: 16, background: 'var(--muted)', borderRadius: 10 }}>
                  <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #1A2D7C, #2546A6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 24, fontWeight: 700, fontFamily: "'Outfit', sans-serif" }}>
                    {settings.adminName.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 16, color: 'var(--brand-navy)' }}>{settings.adminName}</div>
                    <div style={{ fontSize: 13, color: 'var(--muted-foreground)' }}>{settings.adminEmail}</div>
                    <span className="badge badge-info" style={{ marginTop: 4 }}>Administrator</span>
                  </div>
                </div>
              </div>
              <div>
                <label className="form-label">Admin Name</label>
                <input className="form-input" value={settings.adminName} onChange={e => update('adminName', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Admin Email</label>
                <input className="form-input" type="email" value={settings.adminEmail} onChange={e => update('adminEmail', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Session Year</label>
                <input className="form-input" value={settings.sessionYear} onChange={e => update('sessionYear', e.target.value)} placeholder="2024-2025" />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn btn-primary" onClick={saveSettings}>✓ Save Changes</button>
              </div>
            </div>
          )}

          {activeTab === 'school' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">School Name</label>
                <input className="form-input" value={settings.schoolName} onChange={e => update('schoolName', e.target.value)} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">School Address</label>
                <input className="form-input" value={settings.schoolAddress} onChange={e => update('schoolAddress', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={settings.schoolPhone} onChange={e => update('schoolPhone', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" value={settings.schoolEmail} onChange={e => update('schoolEmail', e.target.value)} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn btn-primary" onClick={saveSettings}>✓ Save School Info</button>
              </div>
            </div>
          )}

          {activeTab === 'password' && (
            <div style={{ maxWidth: 400 }}>
              <div className="alert-card alert-info" style={{ marginBottom: 20 }}>
                <span>ℹ️</span>
                <div style={{ fontSize: 13 }}>Default login: <strong>admin</strong> / <strong>admin123</strong></div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label className="form-label">Current Password</label>
                  <input className="form-input" type="password" value={currentPass} onChange={e => setCurrentPass(e.target.value)} placeholder="Enter current password" />
                </div>
                <div>
                  <label className="form-label">New Password</label>
                  <input className="form-input" type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Minimum 6 characters" />
                </div>
                <div>
                  <label className="form-label">Confirm New Password</label>
                  <input className="form-input" type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} placeholder="Re-enter new password" />
                </div>
                <button className="btn btn-primary" onClick={changePassword} style={{ alignSelf: 'flex-start' }}>🔒 Change Password</button>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div>
              {/* System Status */}
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8, padding: '16px 20px', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#16a34a', display: 'inline-block' }} />
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 15, color: '#166534' }}>● Local System — Online & Ready</span>
                </div>
                <div style={{ fontSize: 13, color: '#166534', lineHeight: 1.7 }}>
                  <div>✅ Local Storage: Active</div>
                  <div>✅ Offline Mode: Enabled</div>
                  <div>✅ No Internet Required</div>
                  <div>✅ Data Persists After Restart</div>
                </div>
              </div>

              {/* Database Stats */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 14, color: 'var(--brand-navy)', marginBottom: 12 }}>Local Database Status</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
                  {[
                    { label: 'Students', value: store.getStudents().length, icon: '🎓' },
                    { label: 'Furniture', value: store.getFurniture().length, icon: '🪑' },
                    { label: 'Stationery', value: store.getStationery().length, icon: '✏️' },
                    { label: 'Fee Records', value: store.getFees().length, icon: '💰' },
                  ].map(item => (
                    <div key={item.label} style={{ background: 'var(--muted)', borderRadius: 8, padding: '10px 12px', textAlign: 'center' }}>
                      <div style={{ fontSize: 20 }}>{item.icon}</div>
                      <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 22, color: 'var(--brand-navy)' }}>{item.value}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted-foreground)', fontWeight: 600 }}>{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clear Data */}
              <div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 14, color: '#C8102E', marginBottom: 12 }}>⚠️ Danger Zone</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {['students', 'furniture', 'stationery', 'fees'].map(type => (
                    <div key={type} style={{ background: '#fff1f2', borderRadius: 6, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#9f1239', textTransform: 'capitalize' }}>Clear all {type}</span>
                      <button className="btn btn-danger btn-sm" onClick={() => clearData(type)}>Clear</button>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted-foreground)', marginTop: 8 }}>⚠️ These actions cannot be undone. Data will be permanently deleted.</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
