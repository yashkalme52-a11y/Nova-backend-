import React, { useState, useEffect } from 'react';
import { Bell, Plus, CheckCircle2, Clock, Trash2, Edit3, Repeat, AlertCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { api } from '../api';

export const RemindersView = () => {
  const { t } = useSettings();
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');

  const [showModal, setShowModal] = useState(false);
  const [editReminder, setEditReminder] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formTime, setFormTime] = useState('09:00');
  const [formRecurring, setFormRecurring] = useState('none');
  const [formPriority, setFormPriority] = useState('normal');

  const [snoozeReminder, setSnoozeReminder] = useState(null);

  const loadReminders = async () => {
    setLoading(true);
    try {
      const res = await api.getReminders();
      setReminders(res.reminders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReminders();
  }, []);

  const openAddModal = () => {
    setEditReminder(null);
    setFormTitle('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormTime('09:00');
    setFormRecurring('none');
    setFormPriority('normal');
    setShowModal(true);
  };

  const openEditModal = (rem) => {
    setEditReminder(rem);
    setFormTitle(rem.title);
    setFormDate(rem.date);
    setFormTime(rem.time);
    setFormRecurring(rem.recurring || 'none');
    setFormPriority(rem.priority || 'normal');
    setShowModal(true);
  };

  const handleSaveReminder = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    try {
      if (editReminder) {
        await api.updateReminder(editReminder.id, {
          title: formTitle,
          date: formDate,
          time: formTime,
          recurring: formRecurring,
          priority: formPriority
        });
      } else {
        await api.addReminder({
          title: formTitle,
          date: formDate,
          time: formTime,
          recurring: formRecurring,
          priority: formPriority
        });
      }
      setShowModal(false);
      loadReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleComplete = async (id) => {
    try {
      await api.toggleReminderComplete(id);
      loadReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSnooze = async (minutes) => {
    if (!snoozeReminder) return;
    try {
      await api.snoozeReminder(snoozeReminder.id, { minutes });
      setSnoozeReminder(null);
      loadReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReminder = async (id) => {
    try {
      await api.deleteReminder(id);
      loadReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredReminders = reminders.filter(r =>
    activeTab === 'active' ? r.completed === 0 : r.completed === 1
  );

  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell color="#f59e0b" /> {t.remindersSummary}
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Daily, weekly & custom recurring reminders.</p>
        </div>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} /> {t.addReminder}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--surface-border)', paddingBottom: '8px' }}>
        <button
          onClick={() => setActiveTab('active')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '15px',
            fontWeight: activeTab === 'active' ? 700 : 400,
            color: activeTab === 'active' ? '#f59e0b' : 'var(--text-secondary)',
            cursor: 'pointer',
            borderBottom: activeTab === 'active' ? '2px solid #f59e0b' : 'none',
            paddingBottom: '4px'
          }}
        >
          Active ({reminders.filter(r => r.completed === 0).length})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '15px',
            fontWeight: activeTab === 'completed' ? 700 : 400,
            color: activeTab === 'completed' ? '#f59e0b' : 'var(--text-secondary)',
            cursor: 'pointer',
            borderBottom: activeTab === 'completed' ? '2px solid #f59e0b' : 'none',
            paddingBottom: '4px'
          }}
        >
          {t.completed} ({reminders.filter(r => r.completed === 1).length})
        </button>
      </div>

      {filteredReminders.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
          <Bell size={32} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
          <p>{t.noRemindersYet}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredReminders.map(rem => (
            <div key={rem.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button className="btn-icon" style={{ width: '38px', height: '38px' }} onClick={() => handleToggleComplete(rem.id)}>
                  <CheckCircle2 size={18} color={rem.completed === 1 ? 'var(--text-muted)' : '#f59e0b'} />
                </button>
                <div>
                  <div style={{
                    fontSize: '15px',
                    fontWeight: 600,
                    textDecoration: rem.completed === 1 ? 'line-through' : 'none',
                    color: rem.completed === 1 ? 'var(--text-muted)' : 'var(--text-primary)'
                  }}>
                    {rem.title}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> {rem.date} at {rem.time}
                    </span>
                    {rem.recurring && rem.recurring !== 'none' && (
                      <span className="badge" style={{ background: 'rgba(72, 202, 228, 0.15)', color: 'var(--accent-cyan)' }}>
                        <Repeat size={10} style={{ marginRight: '4px' }} /> {rem.recurring}
                      </span>
                    )}
                    {rem.priority === 'high' && (
                      <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                        <AlertCircle size={10} style={{ marginRight: '4px' }} /> High
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                {rem.completed === 0 && (
                  <button className="btn-secondary" style={{ fontSize: '12px', padding: '4px 8px' }} onClick={() => setSnoozeReminder(rem)}>
                    {t.snooze}
                  </button>
                )}
                <button className="btn-icon" style={{ width: '34px', height: '34px' }} onClick={() => openEditModal(rem)}>
                  <Edit3 size={16} />
                </button>
                <button className="btn-icon" style={{ width: '34px', height: '34px', color: '#ef4444' }} onClick={() => handleDeleteReminder(rem.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>
              {editReminder ? t.edit : t.addReminder}
            </h3>

            <form onSubmit={handleSaveReminder} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Title</label>
                <input
                  className="input-field"
                  placeholder="e.g., Doctor Appointment, Pay Electricity Bill"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Time</label>
                  <input
                    type="time"
                    className="input-field"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Repeat</label>
                  <select
                    className="input-field"
                    value={formRecurring}
                    onChange={(e) => setFormRecurring(e.target.value)}
                  >
                    <option value="none">Does not repeat</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Priority</label>
                  <select
                    className="input-field"
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  {t.cancel}
                </button>
                <button type="submit" className="btn-primary">
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {snoozeReminder && (
        <div className="modal-overlay" onClick={() => setSnoozeReminder(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '12px' }}>
              {t.snooze}: {snoozeReminder.title}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Select how long to snooze this reminder:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button className="btn-secondary" onClick={() => handleSnooze(15)}>
                15 Minutes
              </button>
              <button className="btn-secondary" onClick={() => handleSnooze(60)}>
                1 Hour
              </button>
              <button className="btn-secondary" onClick={() => handleSnooze(1440)}>
                Tomorrow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
