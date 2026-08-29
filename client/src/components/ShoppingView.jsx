import React, { useState, useEffect } from 'react';
import { ShoppingBag, Plus, Search, CheckCircle2, Trash2, Edit3, Undo, Users } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { api } from '../api';

const CATEGORIES = [
  'All',
  'Groceries',
  'Household',
  'Personal Care',
  'Medicine',
  'Clothing',
  'Electronics',
  'Other'
];

export const ShoppingView = () => {
  const { t } = useSettings();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formQty, setFormQty] = useState('1');
  const [formCategory, setFormCategory] = useState('Groceries');
  const [formShared, setFormShared] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await api.getShopping();
      setItems(res.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const openAddModal = () => {
    setEditItem(null);
    setFormTitle('');
    setFormQty('1');
    setFormCategory('Groceries');
    setFormShared(false);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditItem(item);
    setFormTitle(item.title);
    setFormQty(item.quantity);
    setFormCategory(item.category);
    setFormShared(item.is_shared === 1);
    setShowModal(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    try {
      if (editItem) {
        await api.updateShopping(editItem.id, {
          title: formTitle,
          quantity: formQty,
          category: formCategory,
          is_shared: formShared
        });
      } else {
        await api.addShopping({
          title: formTitle,
          quantity: formQty,
          category: formCategory,
          is_shared: formShared
        });
      }
      setShowModal(false);
      loadItems();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePurchased = async (id) => {
    try {
      await api.toggleShopping(id);
      loadItems();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (id) => {
    try {
      await api.deleteShopping(id);
      loadItems();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearPurchased = async () => {
    try {
      await api.clearPurchasedShopping();
      loadItems();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredItems = items.filter(item => {
    const isPendingMatch = activeTab === 'pending' ? item.purchased === 0 : item.purchased === 1;
    const isCatMatch = selectedCategory === 'All' || item.category === selectedCategory;
    const isSearchMatch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return isPendingMatch && isCatMatch && isSearchMatch;
  });

  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag color="var(--accent-cyan)" /> {t.shoppingSummary}
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Organize groceries and everyday purchases.</p>
        </div>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} /> {t.addItem}
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--surface-border)', paddingBottom: '8px' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setActiveTab('pending')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '15px',
              fontWeight: activeTab === 'pending' ? 700 : 400,
              color: activeTab === 'pending' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              cursor: 'pointer',
              borderBottom: activeTab === 'pending' ? '2px solid var(--accent-cyan)' : 'none',
              paddingBottom: '4px'
            }}
          >
            {t.pending} ({items.filter(i => i.purchased === 0).length})
          </button>
          <button
            onClick={() => setActiveTab('purchased')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '15px',
              fontWeight: activeTab === 'purchased' ? 700 : 400,
              color: activeTab === 'purchased' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              cursor: 'pointer',
              borderBottom: activeTab === 'purchased' ? '2px solid var(--accent-cyan)' : 'none',
              paddingBottom: '4px'
            }}
          >
            {t.purchased} ({items.filter(i => i.purchased === 1).length})
          </button>
        </div>

        {activeTab === 'purchased' && items.some(i => i.purchased === 1) && (
          <button className="btn-secondary" style={{ fontSize: '12px', padding: '4px 10px' }} onClick={handleClearPurchased}>
            Clear Purchased
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
          <input
            className="input-field"
            style={{ paddingLeft: '38px' }}
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                background: selectedCategory === cat ? 'var(--accent-cyan)' : 'var(--pill-bg)',
                color: selectedCategory === cat ? '#050914' : 'var(--text-primary)',
                border: '1px solid var(--pill-border)',
                borderRadius: '20px',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: selectedCategory === cat ? 600 : 400,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
          <ShoppingBag size={32} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
          <p>{t.noItemsYet}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredItems.map(item => (
            <div key={item.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button className="btn-icon" style={{ width: '38px', height: '38px' }} onClick={() => handleTogglePurchased(item.id)}>
                  {item.purchased === 1 ? <Undo size={18} color="#f59e0b" /> : <CheckCircle2 size={18} color="var(--accent-cyan)" />}
                </button>
                <div>
                  <div style={{
                    fontSize: '15px',
                    fontWeight: 600,
                    textDecoration: item.purchased === 1 ? 'line-through' : 'none',
                    color: item.purchased === 1 ? 'var(--text-muted)' : 'var(--text-primary)'
                  }}>
                    {item.title}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '2px' }}>
                    <span className="badge">{item.category}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Qty: {item.quantity}</span>
                    {item.is_shared === 1 && (
                      <span className="badge" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#a855f7', borderColor: 'rgba(168, 85, 247, 0.3)' }}>
                        <Users size={10} style={{ marginRight: '4px' }} /> Shared
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                <button className="btn-icon" style={{ width: '34px', height: '34px' }} onClick={() => openEditModal(item)}>
                  <Edit3 size={16} />
                </button>
                <button className="btn-icon" style={{ width: '34px', height: '34px', color: '#ef4444' }} onClick={() => handleDeleteItem(item.id)}>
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
              {editItem ? t.edit : t.addItem}
            </h3>

            <form onSubmit={handleSaveItem} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{t.title}</label>
                <input
                  className="input-field"
                  placeholder="e.g., Organic Almond Milk"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{t.quantity}</label>
                  <input
                    className="input-field"
                    placeholder="e.g., 2 packs"
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>{t.category}</label>
                  <select
                    className="input-field"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                <input
                  type="checkbox"
                  checked={formShared}
                  onChange={(e) => setFormShared(e.target.checked)}
                />
                {t.sharedWithFamily}
              </label>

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
    </div>
  );
};
