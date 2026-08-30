import React, { useState } from 'react';
import { Sparkles, X, ShieldCheck, Zap, Users, Cloud, Search } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import Logo from './Logo';

export const PremiumModal = ({ onClose, onOpenLegal }) => {
  const { t } = useSettings();
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [purchaseTokenInput, setPurchaseTokenInput] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      // If running inside Android WebView with Google Play Billing Bridge
      if (window.AndroidBillingBridge) {
        window.AndroidBillingBridge.launchBillingFlow('oruvia_lifetime_premium');
        setSuccessMsg('Launching Google Play Purchase window...');
        return;
      }

      // Prompts user that native Google Play checkout is active
      setErrorMsg('Google Play Purchase flow must be completed in the Android App or via Purchase Token verification.');
      setShowTokenInput(true);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Checkout action failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyToken = async (e) => {
    e.preventDefault();
    if (!purchaseTokenInput.trim()) return;
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await api.verifyGooglePlayToken({
        productId: 'oruvia_lifetime_premium',
        purchaseToken: purchaseTokenInput.trim()
      });
      await refreshUser();
      setSuccessMsg('✨ ' + res.message);
      setShowTokenInput(false);
      setPurchaseTokenInput('');
    } catch (err) {
      setErrorMsg(err.message || 'Token verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await api.verifyPremium();
      await refreshUser();
      if (res.is_premium) {
        setSuccessMsg('Purchases verified! Premium active.');
      } else {
        setErrorMsg('No existing verified lifetime purchase record found for this account.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to restore purchases.');
    } finally {
      setLoading(false);
    }
  };

  const isPremium = user && user.is_premium === 1;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '560px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <Logo size="md" />
          <button className="btn-icon" style={{ width: '36px', height: '36px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="glass-card" style={{
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(72, 202, 228, 0.2))',
          borderColor: '#f59e0b',
          textAlign: 'center',
          padding: '24px 16px',
          marginBottom: '20px'
        }}>
          <span className="badge" style={{ background: '#f59e0b', color: '#050914', marginBottom: '8px' }}>
            {t.oneTimePurchase}
          </span>
          <h2 style={{ fontSize: '28px', fontWeight: 800, margin: '8px 0', color: 'var(--text-primary)' }}>
            $29.99 <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>/ Pay once, own forever</span>
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '380px', margin: '0 auto' }}>
            No subscriptions. No monthly billing. Permanent account entitlement across all your devices.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
          {[
            { icon: Zap, title: 'Unlimited Items & Lists', desc: 'No limits on shopping items, reminders, or stored locations.' },
            { icon: Users, title: 'Family Sharing', desc: 'Sync lists, reminders, and items securely with your family.' },
            { icon: Cloud, title: 'Cloud Backup & Sync', desc: 'All data permanently saved and backed up on private database.' },
            { icon: Search, title: 'Advanced Search & JSON Exports', desc: 'Full universal cross-module search and raw data export.' },
            { icon: Sparkles, title: 'Smart Voice AI Parsing', desc: 'Direct voice-to-structure intelligence for instant quick adds.' }
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '10px',
                  background: 'var(--pill-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Icon size={16} color="var(--accent-cyan)" />
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600 }}>{f.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{f.desc}</div>
                </div>
              </div>
            );
          })}
        </div>

        {successMsg && (
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', fontSize: '13px', textAlign: 'center', marginBottom: '16px' }}>
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', fontSize: '13px', textAlign: 'center', marginBottom: '16px' }}>
            {errorMsg}
          </div>
        )}

        {isPremium ? (
          <div style={{ textAlign: 'center', padding: '12px', background: 'var(--pill-bg)', borderRadius: '12px', fontWeight: 600, color: 'var(--accent-cyan)' }}>
            ✓ Premium Lifetime Access Active
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button className="btn-primary" style={{ width: '100%', fontSize: '16px', padding: '14px' }} onClick={handleCheckout} disabled={loading}>
              <ShieldCheck size={20} /> Purchase Google Play Entitlement ($29.99)
            </button>
            <button className="btn-secondary" style={{ width: '100%', fontSize: '12px' }} onClick={handleRestore} disabled={loading}>
              Restore Lifetime Purchase
            </button>

            {!showTokenInput ? (
              <button
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '11px', textDecoration: 'underline', cursor: 'pointer', textAlign: 'center' }}
                onClick={() => setShowTokenInput(true)}
              >
                Verify Google Play Purchase Token
              </button>
            ) : (
              <form onSubmit={handleVerifyToken} style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Paste Google Play Purchase Token..."
                  value={purchaseTokenInput}
                  onChange={(e) => setPurchaseTokenInput(e.target.value)}
                  style={{ fontSize: '12px' }}
                  required
                />
                <button type="submit" className="btn-primary" style={{ fontSize: '12px', whiteSpace: 'nowrap' }} disabled={loading}>
                  Verify Token
                </button>
              </form>
            )}
          </div>
        )}

        <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)' }}>
          See our{' '}
          <span style={{ color: 'var(--accent-cyan)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => onOpenLegal && onOpenLegal('premium_terms')}>
            Premium Purchase Terms
          </span>{' '}
          &{' '}
          <span style={{ color: 'var(--accent-cyan)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => onOpenLegal && onOpenLegal('privacy')}>
            Privacy Policy
          </span>.
        </div>
      </div>
    </div>
  );
};
