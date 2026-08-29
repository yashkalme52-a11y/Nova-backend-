import React from 'react';
import { Settings, Globe, Moon, Sun, DollarSign, Clock, X } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi (हिंदी)' },
  { code: 'mr', label: 'Marathi (मराठी)' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'pt', label: 'Portuguese (Português)' },
  { code: 'ar', label: 'Arabic (العربية) [RTL]' },
  { code: 'ja', label: 'Japanese (日本語)' },
  { code: 'ko', label: 'Korean (한국어)' },
  { code: 'zh', label: 'Chinese (中文)' }
];

const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥)' },
  { code: 'CAD', symbol: '$', label: 'CAD ($)' },
  { code: 'AUD', symbol: '$', label: 'AUD ($)' }
];

export const SettingsModal = ({ onClose, onOpenFamily }) => {
  const { t, settings, updateSettings } = useSettings();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings color="var(--accent-cyan)" /> {t.settings}
          </h3>
          <button className="btn-icon" style={{ width: '36px', height: '36px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Globe size={16} color="var(--accent-cyan)" /> {t.language}
            </label>
            <select
              className="input-field"
              value={settings.language || 'en'}
              onChange={(e) => updateSettings({ language: e.target.value })}
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              {settings.theme === 'dark' ? <Moon size={16} color="var(--accent-teal)" /> : <Sun size={16} color="#f59e0b" />} {t.theme}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                style={{
                  padding: '10px',
                  borderRadius: '12px',
                  border: settings.theme === 'dark' ? '1px solid var(--accent-cyan)' : '1px solid var(--surface-border)',
                  background: settings.theme === 'dark' ? 'var(--pill-bg)' : 'var(--input-bg)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600
                }}
              >
                {t.darkTheme}
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                style={{
                  padding: '10px',
                  borderRadius: '12px',
                  border: settings.theme === 'light' ? '1px solid var(--accent-cyan)' : '1px solid var(--surface-border)',
                  background: settings.theme === 'light' ? 'var(--pill-bg)' : 'var(--input-bg)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600
                }}
              >
                {t.lightTheme}
              </button>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <DollarSign size={16} color="#f59e0b" /> {t.currency}
            </label>
            <select
              className="input-field"
              value={settings.currency || 'USD'}
              onChange={(e) => updateSettings({ currency: e.target.value })}
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Clock size={16} color="var(--accent-teal)" /> {t.timeFormat}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                onClick={() => updateSettings({ time_format: '12h' })}
                style={{
                  padding: '10px',
                  borderRadius: '12px',
                  border: settings.time_format === '12h' ? '1px solid var(--accent-cyan)' : '1px solid var(--surface-border)',
                  background: settings.time_format === '12h' ? 'var(--pill-bg)' : 'var(--input-bg)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                12-Hour (10:00 AM)
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ time_format: '24h' })}
                style={{
                  padding: '10px',
                  borderRadius: '12px',
                  border: settings.time_format === '24h' ? '1px solid var(--accent-cyan)' : '1px solid var(--surface-border)',
                  background: settings.time_format === '24h' ? 'var(--pill-bg)' : 'var(--input-bg)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                24-Hour (10:00)
              </button>
            </div>
          </div>

          <button className="btn-secondary" style={{ width: '100%', marginTop: '6px' }} onClick={() => { onClose(); onOpenFamily(); }}>
            {t.familySharing}
          </button>
        </div>
      </div>
    </div>
  );
};
