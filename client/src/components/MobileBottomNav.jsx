import React from 'react';
import { Home, ShoppingBag, Plus, Archive, Bell } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export const MobileBottomNav = ({ activeTab, setActiveTab, onOpenQuickAdd }) => {
  const { t } = useSettings();

  const navItems = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'shopping', label: t.shopping, icon: ShoppingBag },
    { id: 'quick_add', label: t.quickAdd, icon: Plus, isAction: true },
    { id: 'things', label: t.things, icon: Archive },
    { id: 'reminders', label: t.reminders, icon: Bell }
  ];

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'var(--surface-bg)',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid var(--surface-border)',
      padding: '8px 16px 12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      zIndex: 90
    }}>
      {navItems.map(item => {
        const Icon = item.icon;
        if (item.isAction) {
          return (
            <button
              key={item.id}
              onClick={onOpenQuickAdd}
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-teal))',
                color: '#050914',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 20px var(--accent-glow)',
                cursor: 'pointer',
                transform: 'translateY(-12px)'
              }}
              title={item.label}
            >
              <Plus size={28} />
            </button>
          );
        }

        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              background: 'none',
              border: 'none',
              color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: isActive ? 600 : 400,
              cursor: 'pointer',
              padding: '6px 12px',
              minWidth: '54px',
              minHeight: '44px'
            }}
          >
            <Icon size={20} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
