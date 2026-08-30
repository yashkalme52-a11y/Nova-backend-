import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Sparkles, X, Check, ArrowRight } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { api } from '../api';

export function parseVoiceIntent(text) {
  const lower = text.toLowerCase().trim();

  if (lower.includes('shopping') || lower.includes('buy') || lower.includes('groceries') || lower.includes('store') || lower.includes('market')) {
    let cleanTitle = lower.replace(/\b(add|to|shopping|list|buy|groceries|the)\b/gi, '').replace(/\s+/g, ' ').trim();
    if (!cleanTitle) cleanTitle = text;
    return { type: 'shopping', title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1), detail: '1' };
  }

  if (lower.includes(' is in ') || lower.includes(' kept in ') || lower.includes(' in the ') || lower.includes(' drawer') || lower.includes(' shelf') || lower.includes(' cabinet')) {
    const parts = lower.split(/ is in | kept in | in the | in /);
    if (parts.length >= 2) {
      const title = parts[0].replace(/\b(my|the)\b/gi, '').replace(/\s+/g, ' ').trim();
      const location = parts[1].trim();
      return { type: 'thing', title: title.charAt(0).toUpperCase() + title.slice(1), detail: location.charAt(0).toUpperCase() + location.slice(1) };
    }
  }

  if (lower.includes('remind') || lower.includes('reminder') || lower.includes('tomorrow') || lower.includes('at ') || lower.includes('pm') || lower.includes('am')) {
    let cleanTitle = lower.replace(/\b(remind me to|remind me|reminder|tomorrow|at \d+\s*(am|pm)?)\b/gi, '').replace(/\s+/g, ' ').trim();
    if (!cleanTitle) cleanTitle = text;
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    return { type: 'reminder', title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1), detail: tomorrow, time: '09:00' };
  }

  return { type: 'shopping', title: text.charAt(0).toUpperCase() + text.slice(1), detail: '1' };
}

export const VoiceAddModal = ({ onClose, onSaved }) => {
  const { t } = useSettings();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [fallbackInput, setFallbackInput] = useState('');
  const [parsedResult, setParsedResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const text = event.results[current][0].transcript;
      setTranscript(text);
      setParsedResult(parseVoiceIntent(text));
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    try {
      recognition.start();
    } catch (e) {
      setIsListening(false);
    }

    return () => {
      try { recognition.stop(); } catch (e) {}
    };
  }, []);

  const handleProcessText = (textVal) => {
    const parsed = parseVoiceIntent(textVal);
    setTranscript(textVal);
    setParsedResult(parsed);
  };

  const handleConfirmSave = async () => {
    if (!parsedResult) return;
    setLoading(true);
    try {
      if (parsedResult.type === 'shopping') {
        await api.addShopping({ title: parsedResult.title, quantity: parsedResult.detail || '1', category: 'Groceries' });
      } else if (parsedResult.type === 'thing') {
        await api.addThing({ title: parsedResult.title, location: parsedResult.detail || 'Home', notes: '' });
      } else if (parsedResult.type === 'reminder') {
        await api.addReminder({ title: parsedResult.title, date: parsedResult.detail, time: parsedResult.time || '09:00' });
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
          <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles color="var(--accent-cyan)" /> {t.voiceAdd}
          </h3>
          <button className="btn-icon" style={{ width: '36px', height: '36px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ textAlign: 'center', padding: '24px 10px' }}>
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            background: isListening ? 'linear-gradient(135deg, #f59e0b, #ef4444)' : 'linear-gradient(135deg, var(--accent-cyan), var(--accent-teal))',
            margin: '0 auto 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px var(--accent-glow)'
          }}>
            {isListening ? <Mic size={36} color="#fff" /> : <MicOff size={36} color="#050914" />}
          </div>

          <p style={{ fontSize: '14px', fontWeight: 600, color: isListening ? '#f59e0b' : 'var(--text-primary)' }}>
            {isListening ? t.speechListening : 'Voice recognition ready'}
          </p>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
            {t.speechFallbackPrompt}
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              className="input-field"
              placeholder='e.g., "Add milk to shopping" or "Passport is in bedroom drawer"'
              value={fallbackInput}
              onChange={(e) => setFallbackInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleProcessText(fallbackInput)}
            />
            <button className="btn-primary" onClick={() => handleProcessText(fallbackInput)}>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {parsedResult && (
          <div className="glass-card" style={{ borderColor: 'var(--accent-cyan)', marginBottom: '16px' }}>
            <span className="badge" style={{ marginBottom: '8px', textTransform: 'uppercase' }}>
              Detected: {parsedResult.type}
            </span>
            <div style={{ fontSize: '16px', fontWeight: 700 }}>{parsedResult.title}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Detail: {parsedResult.detail}
            </div>

            <button className="btn-primary" style={{ width: '100%', marginTop: '14px' }} onClick={handleConfirmSave} disabled={loading}>
              <Check size={18} /> Confirm & Add
            </button>
          </div>
        )}

        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          <div>💡 Examples:</div>
          <div>• "{t.voiceExampleShopping}"</div>
          <div>• "{t.voiceExampleReminder}"</div>
          <div>• "{t.voiceExampleThing}"</div>
        </div>
      </div>
    </div>
  );
};
