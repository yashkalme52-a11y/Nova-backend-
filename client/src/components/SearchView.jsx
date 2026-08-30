import React, { useState } from 'react';
import { Search, ShoppingBag, Archive, Bell, X, ArrowRight } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { api } from '../api';

export const SearchView = ({ onClose, setActiveTab }) => {
  const { t } = useSettings();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterSource, setFilterSource] = useState('all');

  const handleSearch = async (val) => {
    setQuery(val);
    if (!val.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await api.search(val);
      setResults(res.results || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = results.filter(r => filterSource === 'all' || r.source === filterSource);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Search color="var(--accent-cyan)" /> Universal Search
          </h3>
          <button className="btn-icon" style={{ width: '36px', height: '36px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ position: 'relative', marginBottom: '14px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
          <input
            className="input-field"
            style={{ paddingLeft: '38px' }}
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            autoFocus
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          {['all', 'shopping', 'things', 'reminders'].map(src => (
            <button
              key={src}
              onClick={() => setFilterSource(src)}
              style={{
                background: filterSource === src ? 'var(--accent-cyan)' : 'var(--pill-bg)',
                color: filterSource === src ? '#050914' : 'var(--text-primary)',
                border: '1px solid var(--pill-border)',
                borderRadius: '16px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: filterSource === src ? 600 : 400,
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {src === 'all' ? 'All Sources' : src}
            </button>
          ))}
        </div>

        {query && filteredResults.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)' }}>
            {t.noSearchResults}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '50vh', overflowY: 'auto' }}>
          {filteredResults.map(item => (
            <div key={`${item.source}-${item.id}`} className="glass-card" style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'var(--pill-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {item.source === 'shopping' && <ShoppingBag size={18} color="var(--accent-cyan)" />}
                  {item.source === 'things' && <Archive size={18} color="var(--accent-teal)" />}
                  {item.source === 'reminders' && <Bell size={18} color="#f59e0b" />}
                </div>

                <div>
                  <div style={{ fontSize: '15px', fontWeight: 600 }}>{item.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {item.sub} {item.detail ? `· ${item.detail}` : ''}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge" style={{ textTransform: 'uppercase', fontSize: '10px' }}>
                  {item.source}
                </span>
                <button
                  className="btn-icon"
                  style={{ width: '32px', height: '32px' }}
                  onClick={() => {
                    setActiveTab(item.source);
                    onClose();
                  }}
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
