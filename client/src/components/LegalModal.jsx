import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, FileText, Lock } from 'lucide-react';
import { api } from '../api';
import Logo from './Logo';

export default function LegalModal({ docType = 'privacy', onClose }) {
  const [currentType, setCurrentType] = useState(docType);
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    api.getLegalDoc(currentType)
      .then(data => {
        if (isMounted) setDoc(data);
      })
      .catch(console.error)
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, [currentType]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col h-[550px] max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <Logo size="sm" />
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800/80 bg-slate-950/50 px-4 py-2 gap-2">
          <button
            onClick={() => setCurrentType('privacy')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              currentType === 'privacy'
                ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" /> Privacy Policy
          </button>
          <button
            onClick={() => setCurrentType('terms')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              currentType === 'terms'
                ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Terms of Service
          </button>
          <button
            onClick={() => setCurrentType('premium_terms')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              currentType === 'premium_terms'
                ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Premium Terms
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 text-slate-300 text-sm leading-relaxed">
          {loading ? (
            <div className="flex items-center justify-center h-full text-slate-500 text-xs">
              Loading legal documents...
            </div>
          ) : (
            <div>
              <h2 className="text-lg font-bold text-slate-100 mb-1">{doc?.title}</h2>
              <p className="text-xs text-slate-500 mb-4">Last Updated: {doc?.updated_at}</p>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-300">
                {doc?.content}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
