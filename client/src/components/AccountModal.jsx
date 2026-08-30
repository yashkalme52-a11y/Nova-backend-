import React, { useState } from 'react';
import { LogOut, Download, Trash2, X } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import Logo from './Logo';

export const AccountModal = ({ onClose, onOpenPremium, onOpenLegal }) => {
  const { t } = useSettings();
  const { user, login, register, googleLogin, logout } = useAuth();

  const [isLoginTab, setIsLoginTab] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmitAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLoginTab) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSim = async () => {
    setLoading(true);
    try {
      await googleLogin('Demo User', 'demo@oruvia.com', 'google_id_12345');
      onClose();
    } catch (err) {
      setError(err.message || 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async () => {
    try {
      const exportRes = await api.exportData();
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportRes, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `oruvia_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to delete your account? All private data will be permanently removed.')) {
      try {
        await api.deleteAccount();
        logout();
        onClose();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <Logo size="sm" />
          <button className="btn-icon" style={{ width: '36px', height: '36px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {user ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-teal))',
                color: '#050914',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                fontWeight: 700
              }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 700 }}>{user.name}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{user.email}</div>
                <div style={{ marginTop: '4px' }}>
                  {user.is_premium === 1 ? (
                    <span className="badge">Lifetime Premium Active</span>
                  ) : (
                    <span className="badge" style={{ cursor: 'pointer' }} onClick={onOpenPremium}>
                      Free Tier (Upgrade $29.99)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={handleExportData}>
                <Download size={18} /> {t.exportData}
              </button>

              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start', color: '#ef4444' }} onClick={handleDeleteAccount}>
                <Trash2 size={18} /> {t.deleteAccount}
              </button>

              <button className="btn-primary" style={{ width: '100%', marginTop: '10px' }} onClick={() => { logout(); onClose(); }}>
                <LogOut size={18} /> {t.logout}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <Logo size="lg" className="justify-center" />
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>{t.tagline}</p>
            </div>

            <div style={{ display: 'flex', borderBottom: '1px solid var(--surface-border)', marginBottom: '16px' }}>
              <button
                onClick={() => setIsLoginTab(true)}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: 'none',
                  border: 'none',
                  borderBottom: isLoginTab ? '2px solid var(--accent-cyan)' : 'none',
                  color: isLoginTab ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  fontWeight: isLoginTab ? 700 : 400,
                  cursor: 'pointer'
                }}
              >
                {t.login}
              </button>
              <button
                onClick={() => setIsLoginTab(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: 'none',
                  border: 'none',
                  borderBottom: !isLoginTab ? '2px solid var(--accent-cyan)' : 'none',
                  color: !isLoginTab ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  fontWeight: !isLoginTab ? 700 : 400,
                  cursor: 'pointer'
                }}
              >
                {t.register}
              </button>
            </div>

            {error && (
              <div style={{ fontSize: '13px', color: '#ef4444', marginBottom: '12px', textAlign: 'center' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmitAuth} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {!isLoginTab && (
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{t.fullName}</label>
                  <input
                    className="input-field"
                    placeholder="Jane Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{t.email}</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{t.password}</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }} disabled={loading}>
                {isLoginTab ? t.login : t.register}
              </button>
            </form>

            <div style={{ textAlign: 'center', margin: '14px 0', fontSize: '12px', color: 'var(--text-muted)' }}>OR</div>

            <button className="btn-secondary" style={{ width: '100%' }} onClick={handleGoogleSim}>
              Google Sign-In
            </button>

            <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)' }}>
              By signing up, you agree to our{' '}
              <span style={{ color: 'var(--accent-cyan)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => onOpenLegal && onOpenLegal('terms')}>
                Terms
              </span>{' '}
              &{' '}
              <span style={{ color: 'var(--accent-cyan)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => onOpenLegal && onOpenLegal('privacy')}>
                Privacy Policy
              </span>.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
