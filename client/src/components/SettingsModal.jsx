import React, { useState } from 'react';
import { Globe, Moon, Sun, DollarSign, Clock, X, Bell, Volume2, Shield, Users, Award, Download, Trash2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { requestNotificationPermission } from '../utils/notifications';
import Logo from './Logo';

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

export const SettingsModal = ({ onClose, onOpenFamily, onOpenLegal }) => {
  const { t, settings, updateSettings } = useSettings();
  const { user, deleteAccount, exportData } = useAuth();
  const [activeSection, setActiveSection] = useState('general');

  const handleToggleNotifications = async (enabled) => {
    if (enabled) {
      await requestNotificationPermission();
    }
    updateSettings({ notification_sound: enabled ? 1 : 0 });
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

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--surface-border)', paddingBottom: '10px', marginBottom: '16px', overflowX: 'auto' }}>
          <button
            style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: activeSection === 'general' ? 'var(--pill-bg)' : 'transparent', color: activeSection === 'general' ? 'var(--accent-cyan)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap' }}
            onClick={() => setActiveSection('general')}
          >
            General
          </button>
          <button
            style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: activeSection === 'voice' ? 'var(--pill-bg)' : 'transparent', color: activeSection === 'voice' ? 'var(--accent-cyan)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap' }}
            onClick={() => setActiveSection('voice')}
          >
            Voice & Sound
          </button>
          <button
            style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: activeSection === 'privacy' ? 'var(--pill-bg)' : 'transparent', color: activeSection === 'privacy' ? 'var(--accent-cyan)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap' }}
            onClick={() => setActiveSection('privacy')}
          >
            Privacy & Data
          </button>
        </div>

        {activeSection === 'general' && (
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
              <Users size={16} /> {t.familySharing}
            </button>
          </div>
        )}

        {activeSection === 'voice' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Bell size={16} color="var(--accent-cyan)" /> Notification Audio Chime
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => handleToggleNotifications(true)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '12px',
                    border: settings.notification_sound !== 0 ? '1px solid var(--accent-cyan)' : '1px solid var(--surface-border)',
                    background: settings.notification_sound !== 0 ? 'var(--pill-bg)' : 'var(--input-bg)',
                    color: 'var(--text-primary)', cursor: 'pointer', fontSize: '13px'
                  }}
                >
                  ON
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleNotifications(false)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '12px',
                    border: settings.notification_sound === 0 ? '1px solid var(--accent-cyan)' : '1px solid var(--surface-border)',
                    background: settings.notification_sound === 0 ? 'var(--pill-bg)' : 'var(--input-bg)',
                    color: 'var(--text-primary)', cursor: 'pointer', fontSize: '13px'
                  }}
                >
                  OFF
                </button>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Volume2 size={16} color="var(--accent-teal)" /> Spoken Voice Alerts (Text-to-Speech)
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => updateSettings({ voice_alerts: 1 })}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '12px',
                    border: settings.voice_alerts !== 0 ? '1px solid var(--accent-teal)' : '1px solid var(--surface-border)',
                    background: settings.voice_alerts !== 0 ? 'var(--pill-bg)' : 'var(--input-bg)',
                    color: 'var(--text-primary)', cursor: 'pointer', fontSize: '13px'
                  }}
                >
                  Enabled
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ voice_alerts: 0 })}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '12px',
                    border: settings.voice_alerts === 0 ? '1px solid var(--accent-teal)' : '1px solid var(--surface-border)',
                    background: settings.voice_alerts === 0 ? 'var(--pill-bg)' : 'var(--input-bg)',
                    color: 'var(--text-primary)', cursor: 'pointer', fontSize: '13px'
                  }}
                >
                  Disabled
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'privacy' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="glass-card" style={{ background: 'var(--input-bg)', padding: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '4px' }}>
                🔒 Explicit Microphone Permissions
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                ORUVIA never listens in the background. The microphone is only active when you explicitly tap the voice assistant button.
              </div>
            </div>

            <button className="btn-secondary" style={{ width: '100%' }} onClick={exportData}>
              <Download size={16} /> Export All Personal Data (JSON)
            </button>

            <button className="btn-danger" style={{ width: '100%', padding: '10px', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid #ef4444', borderRadius: '12px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }} onClick={deleteAccount}>
              <Trash2 size={16} /> Permanently Delete Account
            </button>

            <div style={{ marginTop: '10px', textAlign: 'center', fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <span style={{ color: 'var(--accent-cyan)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => onOpenLegal && onOpenLegal('privacy')}>
                Privacy Policy
              </span>
              <span>•</span>
              <span style={{ color: 'var(--accent-cyan)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => onOpenLegal && onOpenLegal('terms')}>
                Terms of Service
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
