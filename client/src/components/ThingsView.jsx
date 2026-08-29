import React, { useState, useEffect } from 'react';
import { Archive, Plus, Search, MapPin, Trash2, Edit3, Camera, FileText, Image as ImageIcon } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { api } from '../api';

export const ThingsView = () => {
  const { t } = useSettings();
  const [things, setThings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editThing, setEditThing] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formPhoto, setFormPhoto] = useState(null);
  const [previewModalImage, setPreviewModalImage] = useState(null);

  const loadThings = async () => {
    setLoading(true);
    try {
      const res = await api.getThings();
      setThings(res.things || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadThings();
  }, []);

  const openAddModal = () => {
    setEditThing(null);
    setFormTitle('');
    setFormLocation('');
    setFormNotes('');
    setFormPhoto(null);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditThing(item);
    setFormTitle(item.title);
    setFormLocation(item.location);
    setFormNotes(item.notes || '');
    setFormPhoto(item.photo_url || null);
    setShowModal(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveThing = async (e) => {
    e.preventDefault();
    if (!formTitle.trim() || !formLocation.trim()) return;

    try {
      if (editThing) {
        await api.updateThing(editThing.id, {
          title: formTitle,
          location: formLocation,
          notes: formNotes,
          photo_url: formPhoto
        });
      } else {
        await api.addThing({
          title: formTitle,
          location: formLocation,
          notes: formNotes,
          photo_url: formPhoto
        });
      }
      setShowModal(false);
      loadThings();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteThing = async (id) => {
    try {
      await api.deleteThing(id);
      loadThings();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredThings = things.filter(t =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (t.notes && t.notes.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Archive color="var(--accent-teal)" /> {t.thingsSummary}
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>"Where did I keep that?" personal item locator.</p>
        </div>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} /> {t.addThing}
        </button>
      </div>

      <div style={{ position: 'relative' }}>
        <Search size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
        <input
          className="input-field"
          style={{ paddingLeft: '38px' }}
          placeholder="Search items, passport, keys, drawer..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {filteredThings.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
          <Archive size={32} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
          <p>{t.noThingsYet}</p>
        </div>
      ) : (
        <div className="grid-2">
          {filteredThings.map(item => (
            <div key={item.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600 }}>{item.title}</h3>
                  <div style={{ fontSize: '13px', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                    <MapPin size={14} /> {item.location}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button className="btn-icon" style={{ width: '32px', height: '32px' }} onClick={() => openEditModal(item)}>
                    <Edit3 size={14} />
                  </button>
                  <button className="btn-icon" style={{ width: '32px', height: '32px', color: '#ef4444' }} onClick={() => handleDeleteThing(item.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {item.notes && (
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', background: 'var(--input-bg)', padding: '8px 12px', borderRadius: '8px', display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <FileText size={12} /> {item.notes}
                </div>
              )}

              {item.photo_url && (
                <div
                  style={{
                    height: '110px',
                    borderRadius: '12px',
                    backgroundImage: `url(${item.photo_url})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    cursor: 'pointer',
                    marginTop: '4px',
                    border: '1px solid var(--surface-border)'
                  }}
                  onClick={() => setPreviewModalImage(item.photo_url)}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>
              {editThing ? t.edit : t.addThing}
            </h3>

            <form onSubmit={handleSaveThing} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Item Name</label>
                <input
                  className="input-field"
                  placeholder="e.g., Passport, Spare car key"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Location</label>
                <input
                  className="input-field"
                  placeholder="e.g., Bedroom drawer, Study shelf"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Notes (Optional)</label>
                <textarea
                  className="input-field"
                  rows={2}
                  placeholder="e.g., Blue pouch behind books"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  <ImageIcon size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Photo Attachment (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
                />
                {formPhoto && (
                  <div style={{ marginTop: '8px', height: '80px', borderRadius: '8px', backgroundImage: `url(${formPhoto})`, backgroundSize: 'cover' }} />
                )}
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

      {previewModalImage && (
        <div className="modal-overlay" onClick={() => setPreviewModalImage(null)}>
          <div style={{ maxWidth: '90vw', maxHeight: '90vh' }}>
            <img src={previewModalImage} alt="Attachment" style={{ width: '100%', height: 'auto', borderRadius: '16px', border: '1px solid var(--accent-cyan)' }} />
          </div>
        </div>
      )}
    </div>
  );
};
