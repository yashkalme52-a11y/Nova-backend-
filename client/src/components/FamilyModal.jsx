import React, { useState, useEffect } from 'react';
import { Users, Plus, UserCheck, LogOut, X, Copy, Check } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { api } from '../api';

export const FamilyModal = ({ onClose }) => {
  const { t } = useSettings();
  const [familyData, setFamilyData] = useState(null);
  const [groupName, setGroupName] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const loadFamily = async () => {
    setLoading(true);
    try {
      const res = await api.getFamilyGroup();
      setFamilyData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFamily();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    try {
      await api.createFamilyGroup({ name: groupName });
      loadFamily();
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoinGroup = async (e) => {
    e.preventDefault();
    if (!inviteCodeInput.trim()) return;
    try {
      await api.joinFamilyGroup({ invite_code: inviteCodeInput });
      loadFamily();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLeaveGroup = async () => {
    if (window.confirm('Are you sure you want to leave this family group?')) {
      try {
        await api.leaveFamilyGroup();
        loadFamily();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const copyCode = () => {
    if (familyData?.group?.invite_code) {
      navigator.clipboard.writeText(familyData.group.invite_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users color="var(--accent-teal)" /> {t.familySharing}
          </h3>
          <button className="btn-icon" style={{ width: '36px', height: '36px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {familyData?.group ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="glass-card">
              <div style={{ fontSize: '18px', fontWeight: 700 }}>{familyData.group.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Share shopping lists, items & reminders explicitly with family.
              </div>

              <div style={{
                marginTop: '12px',
                padding: '10px 14px',
                background: 'var(--input-bg)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>INVITE CODE</span>
                  <div style={{ fontSize: '16px', fontWeight: 700, letterSpacing: '1px', color: 'var(--accent-cyan)' }}>
                    {familyData.group.invite_code}
                  </div>
                </div>
                <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={copyCode}>
                  {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy Code'}
                </button>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Family Members ({familyData.members.length})</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {familyData.members.map(m => (
                  <div key={m.id} style={{ padding: '10px 12px', background: 'var(--input-bg)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <UserCheck size={16} color="var(--accent-cyan)" />
                      <span style={{ fontSize: '14px', fontWeight: 500 }}>{m.name}</span>
                    </div>
                    <span className="badge" style={{ textTransform: 'capitalize' }}>{m.role}</span>
                  </div>
                ))}
              </div>
            </div>

            <button className="btn-secondary" style={{ color: '#ef4444', justifyContent: 'center' }} onClick={handleLeaveGroup}>
              <LogOut size={16} /> Leave Family Group
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <form onSubmit={handleCreateGroup} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 600 }}>{t.createFamilyGroup}</h4>
              <input
                className="input-field"
                placeholder="e.g. The Smith Family"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary">
                <Plus size={16} /> Create Group
              </button>
            </form>

            <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>OR</div>

            <form onSubmit={handleJoinGroup} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 600 }}>{t.joinFamilyGroup}</h4>
              <input
                className="input-field"
                placeholder="Enter Invite Code (e.g. ORU-ABC123)"
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value)}
                required
              />
              <button type="submit" className="btn-secondary">
                Join Group
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
