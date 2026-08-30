import React, { useState } from 'react';
import { ShoppingBag, Archive, Bell, X, Check } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { api } from '../api';

export const QuickAddModal = ({ onClose, onSaved }) => {
  const { t } = useSettings();
  const [moduleType, setModuleType] = useState('shopping');

  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [time, setTime] = useState('09:00');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      if (moduleType === 'shopping') {
        await api.addShopping({ title, quantity: detail || '1', category: 'Groceries' });
      } else if (moduleType === 'thing') {
        await api.addThing({ title, location: detail || 'Home', notes: '' });
      } else if (moduleType === 'reminder') {
        const today = new Date().toISOString().split('T')[0];
        await api.addReminder({ title, date: detail || today, time: time || '09:00' });
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{t.quickAdd}</h3>
          <button className="btn-icon" style={{ width: '36px', height: '36px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '16px' }}>
          <button
            type="button"
            onClick={() => setModuleType('shopping')}
            style={{
              padding: '10px',
              borderRadius: '12px',
              border: moduleType === 'shopping' ? '1px solid var(--accent-cyan)' : '1px solid var(--surface-border)',
              background: moduleType === 'shopping' ? 'var(--pill-bg)' : 'var(--input-bg)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            <ShoppingBag size={18} color="var(--accent-cyan)" /> {t.shopping}
          </button>

          <button
            type="button"
            onClick={() => setModuleType('thing')}
            style={{
              padding: '10px',
              borderRadius: '12px',
              border: moduleType === 'thing' ? '1px solid var(--accent-teal)' : '1px solid var(--surface-border)',
              background: moduleType === 'thing' ? 'var(--pill-bg)' : 'var(--input-bg)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            <Archive size={18} color="var(--accent-teal)" /> {t.things}
          </button>

          <button
            type="button"
            onClick={() => setModuleType('reminder')}
            style={{
              padding: '10px',
              borderRadius: '12px',
              border: moduleType === 'reminder' ? '1px solid #f59e0b' : '1px solid var(--surface-border)',
              background: moduleType === 'reminder' ? 'var(--pill-bg)' : 'var(--input-bg)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            <Bell size={18} color="#f59e0b" /> {t.reminders}
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{t.title}</label>
            <input
              className="input-field"
              placeholder={moduleType === 'shopping' ? 'e.g. Milk, Eggs' : moduleType === 'thing' ? 'e.g. Passport, Car keys' : 'e.g. Call Mom, Doctor visit'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              {moduleType === 'shopping' ? t.quantity : moduleType === 'thing' ? t.location : t.date}
            </label>
            <input
              type={moduleType === 'reminder' ? 'date' : 'text'}
              className="input-field"
              placeholder={moduleType === 'shopping' ? 'e.g. 2 cartons' : moduleType === 'thing' ? 'e.g. Bedroom drawer' : ''}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
            />
          </div>

          {moduleType === 'reminder' && (
            <div>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{t.time}</label>
              <input
                type="time"
                className="input-field"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button type="button" className="btn-secondary" onClick={onClose}>
              {t.cancel}
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              <Check size={18} /> {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
