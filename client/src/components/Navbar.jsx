import React from 'react';
import { Search, Mic, Settings, User, Sparkles, Moon, Sun } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({ onOpenSearch, onOpenVoice, onOpenSettings, onOpenAccount, onOpenPremium }) => {
  const { t, settings, updateSettings } = useSettings();
  const { user } = useAuth();

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <header style={{
      padding: '16px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid var(--surface-border)',
      background: 'var(--surface-bg)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-teal))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px var(--accent-glow)'
        }}>
          <Sparkles size={22} color="#050914" />
        </div>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 700, letterSpacing: '-0.5px', background: 'linear-gradient(135deg, var(--accent-cyan), var(--text-primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {t.appName}
          </h1>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{t.tagline}</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button className="btn-icon" onClick={onOpenSearch} title={t.search}>
          <Search size={20} />
        </button>

        <button className="btn-icon" onClick={onOpenVoice} title={t.voiceAdd}>
          <Mic size={20} />
        </button>

        <button className="btn-icon" onClick={toggleTheme} title={t.theme}>
          {settings.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {user && user.is_premium === 1 ? (
          <span className="badge" style={{ cursor: 'pointer' }} onClick={onOpenPremium}>
            PRO Lifetime
          </span>
        ) : (
          <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={onOpenPremium}>
            $29.99 PRO
          </button>
        )}

        <button className="btn-icon" onClick={onOpenSettings} title={t.settings}>
          <Settings size={20} />
        </button>

        <button className="btn-icon" onClick={onOpenAccount} title={t.account}>
          <User size={20} />
        </button>
      </div>
    </header>
  );
};
