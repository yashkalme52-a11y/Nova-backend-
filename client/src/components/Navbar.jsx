import React from 'react';
import { Search, Mic, Settings, User, Moon, Sun, Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export const Navbar = ({ onOpenSearch, onOpenVoice, onOpenSettings, onOpenAccount, onOpenPremium, onOpenAssistant }) => {
  const { t, settings, updateSettings } = useSettings();
  const { user } = useAuth();

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <header style={{
      padding: '12px 20px',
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
        <Logo size="md" />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button className="btn-icon" onClick={onOpenSearch} title={t.search}>
          <Search size={20} />
        </button>

        <button
          className="btn-icon"
          onClick={onOpenAssistant}
          title="ORUVIA Assistant"
          style={{
            background: 'linear-gradient(135deg, rgba(56,189,248,0.15), rgba(45,212,191,0.15))',
            color: 'var(--accent-cyan)',
            border: '1px solid rgba(56,189,248,0.3)'
          }}
        >
          <Sparkles size={20} />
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
