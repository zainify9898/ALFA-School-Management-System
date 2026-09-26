import { useState } from 'react';
import Logo from '../components/Logo';
import { store } from '../store';

interface LoginPageProps {
  onSuccess: () => void;
}

export default function LoginPage({ onSuccess }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [curtainOpen, setCurtainOpen] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    const settings = store.getSettings();
    if (
      (username === 'admin' || username === settings.adminEmail) &&
      password === settings.currentPassword
    ) {
      setLoading(true);
      // Brief delay then curtain animation
      setTimeout(() => {
        setCurtainOpen(true);
        setTimeout(() => {
          onSuccess();
        }, 1400);
      }, 600);
    } else {
      setError('Invalid username or password. Please try again.');
    }
  };

  return (
    <div className="login-page" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Decorative background elements */}
      <div style={{ position: 'absolute', top: 60, left: 60, opacity: 0.06 }}>
        <svg width="300" height="300" viewBox="0 0 300 300"><circle cx="150" cy="150" r="130" stroke="white" strokeWidth="2" fill="none"/><circle cx="150" cy="150" r="100" stroke="white" strokeWidth="1" fill="none"/><circle cx="150" cy="150" r="70" stroke="#F5A623" strokeWidth="1.5" fill="none"/></svg>
      </div>
      <div style={{ position: 'absolute', bottom: 40, right: 60, opacity: 0.05 }}>
        <svg width="250" height="250" viewBox="0 0 250 250"><rect x="20" y="20" width="210" height="210" stroke="white" strokeWidth="2" fill="none" rx="4"/><rect x="50" y="50" width="150" height="150" stroke="#C8102E" strokeWidth="1.5" fill="none" rx="4"/></svg>
      </div>

      {/* Tagline on left side */}
      <div style={{ position: 'absolute', left: 80, bottom: 80, maxWidth: 300 }}>
        <div style={{ fontFamily: "'Outfit', sans-serif", color: 'rgba(255,255,255,0.15)', fontSize: 13, lineHeight: 1.8, letterSpacing: 1 }}>
          <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 8, color: 'rgba(255,255,255,0.08)', letterSpacing: 3 }}>ALFA</div>
          <div>Building Tomorrow's</div>
          <div>Leaders Today</div>
          <div style={{ marginTop: 12, height: 2, width: 40, background: '#F5A623', opacity: 0.4 }} />
        </div>
      </div>

      {/* Login Card */}
      <div className="login-card" style={{ animation: curtainOpen ? 'fadeOut 0.4s ease forwards' : undefined }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
          <Logo size="lg" variant="full" />
        </div>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, fontWeight: 600, color: 'var(--muted-foreground)', letterSpacing: 1, textTransform: 'uppercase' }}>
            School Management System
          </div>
        </div>

        <form onSubmit={handleLogin} noValidate>
          {error && (
            <div style={{ background: '#fff1f2', border: '1px solid #fda4af', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#9f1239', display: 'flex', alignItems: 'center', gap: 8, animation: 'slideInUp 0.3s ease' }}>
              <span style={{ fontSize: 16 }}>⚠️</span>
              {error}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Username / Email</label>
            <input
              className="form-input"
              type="text"
              placeholder="admin or admin@alfaschools.edu.pk"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className="form-input"
                type={showPass ? 'text' : 'password'}
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{ paddingRight: 42 }}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--muted-foreground)', lineHeight: 1 }}
              >
                {showPass ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', justifyContent: 'center', fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 15, letterSpacing: 0.5, position: 'relative' }}
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
                Authenticating...
              </span>
            ) : '🔐 Login to System'}
          </button>
        </form>

        <div style={{ marginTop: 20, padding: '12px 16px', background: 'var(--muted)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--muted-foreground)' }}>
          <span style={{ fontSize: 14 }}>🔒</span>
          <span>Secure offline portal. Data stored locally. <strong>Default: admin / admin123</strong></span>
        </div>

        <div style={{ marginTop: 16, textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#16a34a', background: '#f0fdf4', padding: '4px 10px', borderRadius: 20, border: '1px solid #86efac' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16a34a', display: 'inline-block' }} />
            ● Local System — No Internet Required
          </div>
        </div>
      </div>

      {/* Curtain Animation */}
      <div className="curtain-container">
        <div
          className={`curtain-left ${curtainOpen ? 'open' : ''}`}
          style={{ display: curtainOpen || loading ? undefined : 'none' }}
        />
        <div
          className={`curtain-right ${curtainOpen ? 'open' : ''}`}
          style={{ display: curtainOpen || loading ? undefined : 'none' }}
        />
        {curtainOpen && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 2, animation: 'fadeInScale 0.6s ease 0.3s both' }}>
            <div style={{ background: 'white', borderRadius: 20, padding: '24px 32px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <Logo size="xl" variant="full" />
            </div>
            <div style={{ marginTop: 24, fontFamily: "'Outfit', sans-serif", color: 'rgba(255,255,255,0.75)', fontSize: 14, letterSpacing: 2, fontWeight: 500 }}>Loading System...</div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeOut { to { opacity: 0; transform: scale(0.98); } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
