import React, { useState, useEffect } from 'react';
import { ShoppingBag, Archive, Bell, Sparkles, CheckCircle2, Clock, Plus, ChevronRight, AlertCircle, Calendar } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { getReminderLifecycleStatus } from '../utils/notifications';
import { api } from '../api';

export const HomeView = ({ setActiveTab, onOpenQuickAdd, onOpenVoice, onOpenAssistant, onOpenPremium }) => {
  const { t, settings } = useSettings();
  const { user } = useAuth();

  const [shoppingItems, setShoppingItems] = useState([]);
  const [things, setThings] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [sRes, tRes, rRes, sugRes] = await Promise.all([
        api.getShopping(),
        api.getThings(),
        api.getReminders(),
        api.getSuggestions()
      ]);
      setShoppingItems(sRes.items || []);
      setThings(tRes.things || []);
      setReminders(rRes.reminders || []);
      setSuggestions(sugRes.suggestions || []);
    } catch (err) {
      console.error('Failed to load home data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const hour = new Date().getHours();
  let greetingText = t.greetingMorning;
  if (hour >= 12 && hour < 17) greetingText = t.greetingAfternoon;
  else if (hour >= 17) greetingText = t.greetingEvening;

  const pendingShopping = shoppingItems.filter(i => i.purchased === 0);
  const activeReminders = reminders.filter(r => r.completed === 0);

  // Smart attention filter
  const dueNowReminders = activeReminders.filter(r => getReminderLifecycleStatus(r) === 'DUE_NOW');
  const missedReminders = activeReminders.filter(r => getReminderLifecycleStatus(r) === 'MISSED');
  const upcomingReminders = activeReminders.filter(r => getReminderLifecycleStatus(r) === 'UPCOMING' || getReminderLifecycleStatus(r) === 'SNOOZED');

  const handleToggleShopping = async (id) => {
    try {
      await api.toggleShopping(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCompleteReminder = async (id) => {
    try {
      await api.toggleReminderComplete(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Free Trial Banner if applicable */}
      {user && !user.is_premium && (
        <div className="glass-card" style={{
          background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.15), rgba(45, 212, 191, 0.15))',
          borderColor: 'var(--accent-cyan)',
          padding: '12px 16px',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-cyan)' }}>
              🎁 {user.trial_days_remaining > 0 ? `${user.trial_days_remaining} days remaining in your free trial` : 'Free Trial Ended'}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Get lifetime access for $29.99 (One-time payment, no subscription)
            </div>
          </div>
          <button className="btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }} onClick={() => onOpenPremium && onOpenPremium()}>
            Upgrade
          </button>
        </div>
      )}

      {/* Hero Welcome Card */}
      <div className="glass-card" style={{
        background: 'linear-gradient(135deg, rgba(28, 46, 74, 0.9), rgba(11, 19, 43, 0.9))',
        border: '1px solid var(--accent-teal)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span style={{ fontSize: '13px', color: 'var(--accent-cyan)', fontWeight: 600 }}>
            {greetingText}, {user ? user.name : 'friend'}
          </span>
          <h2 style={{ fontSize: '22px', fontWeight: 700, margin: '4px 0 10px', color: 'var(--text-primary)' }}>
            Let's make today a little easier.
          </h2>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}>
            <button className="btn-primary" onClick={onOpenQuickAdd}>
              <Plus size={18} /> {t.quickAdd}
            </button>
            <button className="btn-secondary" onClick={onOpenAssistant} style={{ border: '1px solid var(--accent-cyan)' }}>
              <Sparkles size={18} color="var(--accent-cyan)" /> Assistant
            </button>
            <button className="btn-secondary" onClick={onOpenVoice}>
              <Sparkles size={18} color="var(--accent-teal)" /> {t.voiceAdd}
            </button>
          </div>
        </div>
      </div>

      {/* Smart Urgent Attention Bar */}
      {(dueNowReminders.length > 0 || missedReminders.length > 0) && (
        <div className="glass-card" style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: '#ef4444' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#f87171', fontWeight: 600, fontSize: '14px' }}>
            <AlertCircle size={18} /> Immediate Attention Needed
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {dueNowReminders.map(r => (
              <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(15, 23, 42, 0.6)', padding: '8px 12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#f87171' }}>⏰ DUE NOW: {r.title}</span>
                <button className="btn-icon" style={{ width: '30px', height: '30px' }} onClick={() => handleCompleteReminder(r.id)}>
                  <CheckCircle2 size={16} />
                </button>
              </div>
            ))}
            {missedReminders.map(r => (
              <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(15, 23, 42, 0.6)', padding: '8px 12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '13px', color: '#fca5a5' }}>⚠️ MISSED: {r.title} ({r.time})</span>
                <button className="btn-icon" style={{ width: '30px', height: '30px' }} onClick={() => handleCompleteReminder(r.id)}>
                  <CheckCircle2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Counts Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        <div className="glass-card" style={{ padding: '14px', textAlign: 'center', cursor: 'pointer' }} onClick={() => setActiveTab('shopping')}>
          <ShoppingBag size={22} color="var(--accent-cyan)" style={{ margin: '0 auto 6px' }} />
          <div style={{ fontSize: '20px', fontWeight: 700 }}>{pendingShopping.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t.pending}</div>
        </div>

        <div className="glass-card" style={{ padding: '14px', textAlign: 'center', cursor: 'pointer' }} onClick={() => setActiveTab('things')}>
          <Archive size={22} color="var(--accent-teal)" style={{ margin: '0 auto 6px' }} />
          <div style={{ fontSize: '20px', fontWeight: 700 }}>{things.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t.thingsSummary}</div>
        </div>

        <div className="glass-card" style={{ padding: '14px', textAlign: 'center', cursor: 'pointer' }} onClick={() => setActiveTab('reminders')}>
          <Bell size={22} color="#f59e0b" style={{ margin: '0 auto 6px' }} />
          <div style={{ fontSize: '20px', fontWeight: 700 }}>{activeReminders.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t.reminders}</div>
        </div>
      </div>

      {/* Smart Assistance Card */}
      {suggestions.length > 0 && (
        <div className="glass-card" style={{ borderColor: 'rgba(245, 158, 11, 0.3)', background: 'rgba(245, 158, 11, 0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Sparkles size={18} color="#f59e0b" />
            <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#f59e0b' }}>{t.smartSuggestions}</h3>
          </div>
          <p style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '12px' }}>
            {suggestions[0].description}
          </p>
          <button className="btn-secondary" style={{ fontSize: '13px', padding: '6px 14px' }} onClick={() => setActiveTab(suggestions[0].targetTab)}>
            {suggestions[0].actionLabel} <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* Section: Pending Shopping Items */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag size={18} color="var(--accent-cyan)" /> {t.shoppingSummary}
          </h3>
          <button className="btn-secondary" style={{ fontSize: '12px', padding: '4px 10px' }} onClick={() => setActiveTab('shopping')}>
            View All
          </button>
        </div>

        {pendingShopping.length === 0 ? (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{t.noItemsYet}</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {pendingShopping.slice(0, 4).map(item => (
              <div key={item.id} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: 'var(--input-bg)',
                borderRadius: '12px'
              }}>
                <div>
                  <span style={{ fontSize: '14px', fontWeight: 500 }}>{item.title}</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', marginLeft: '8px' }}>({item.quantity})</span>
                </div>
                <button className="btn-icon" style={{ width: '34px', height: '34px' }} onClick={() => handleToggleShopping(item.id)}>
                  <CheckCircle2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section: Upcoming Reminders */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell size={18} color="#f59e0b" /> {t.remindersSummary}
          </h3>
          <button className="btn-secondary" style={{ fontSize: '12px', padding: '4px 10px' }} onClick={() => setActiveTab('reminders')}>
            View All
          </button>
        </div>

        {activeReminders.length === 0 ? (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{t.noRemindersYet}</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activeReminders.slice(0, 3).map(rem => (
              <div key={rem.id} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: 'var(--input-bg)',
                borderRadius: '12px'
              }}>
                <div>
                  <span style={{ fontSize: '14px', fontWeight: 500 }}>{rem.title}</span>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <Clock size={12} /> {rem.date} at {rem.time}
                  </div>
                </div>
                <button className="btn-icon" style={{ width: '34px', height: '34px' }} onClick={() => handleCompleteReminder(rem.id)}>
                  <CheckCircle2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section: Saved Locations (My Things) */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Archive size={18} color="var(--accent-teal)" /> {t.thingsSummary}
          </h3>
          <button className="btn-secondary" style={{ fontSize: '12px', padding: '4px 10px' }} onClick={() => setActiveTab('things')}>
            View All
          </button>
        </div>

        {things.length === 0 ? (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{t.noThingsYet}</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {things.slice(0, 3).map(item => (
              <div key={item.id} style={{
                padding: '10px 14px',
                background: 'var(--input-bg)',
                borderRadius: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 500 }}>{item.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--accent-cyan)' }}>📍 {item.location}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
