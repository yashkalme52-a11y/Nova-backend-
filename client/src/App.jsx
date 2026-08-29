import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomeView } from './components/HomeView';
import { ShoppingView } from './components/ShoppingView';
import { ThingsView } from './components/ThingsView';
import { RemindersView } from './components/RemindersView';
import { SearchView } from './components/SearchView';
import { QuickAddModal } from './components/QuickAddModal';
import { VoiceAddModal } from './components/VoiceAddModal';
import { AccountModal } from './components/AccountModal';
import { SettingsModal } from './components/SettingsModal';
import { FamilyModal } from './components/FamilyModal';
import { PremiumModal } from './components/PremiumModal';
import AssistantModal from './components/AssistantModal';
import LegalModal from './components/LegalModal';

function AppContent() {
  const [activeTab, setActiveTab] = useState('home');

  // Modal Visibility States
  const [showSearch, setShowSearch] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showVoiceAdd, setShowVoiceAdd] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFamily, setShowFamily] = useState(false);
  const [showPremium, setShowPremium] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [legalDocType, setLegalDocType] = useState(null);

  const openLegalDoc = (type) => setLegalDocType(type);

  const handleSavedAction = () => {};

  return (
    <div className="app-container">
      <div className="celestial-backdrop" />

      <Navbar
        onOpenSearch={() => setShowSearch(true)}
        onOpenVoice={() => setShowVoiceAdd(true)}
        onOpenSettings={() => setShowSettings(true)}
        onOpenAccount={() => setShowAccount(true)}
        onOpenPremium={() => setShowPremium(true)}
        onOpenAssistant={() => setShowAssistant(true)}
      />

      <main style={{ flex: 1, paddingBottom: '20px' }}>
        {activeTab === 'home' && (
          <HomeView
            setActiveTab={setActiveTab}
            onOpenQuickAdd={() => setShowQuickAdd(true)}
            onOpenVoice={() => setShowVoiceAdd(true)}
            onOpenAssistant={() => setShowAssistant(true)}
            onOpenPremium={() => setShowPremium(true)}
          />
        )}

        {activeTab === 'shopping' && <ShoppingView />}
        {activeTab === 'things' && <ThingsView />}
        {activeTab === 'reminders' && <RemindersView />}
      </main>

      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQuickAdd={() => setShowQuickAdd(true)}
      />

      {/* Modals */}
      {showSearch && (
        <SearchView
          onClose={() => setShowSearch(false)}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setShowSearch(false);
          }}
        />
      )}

      {showQuickAdd && (
        <QuickAddModal
          onClose={() => setShowQuickAdd(false)}
          onSaved={handleSavedAction}
        />
      )}

      {showVoiceAdd && (
        <VoiceAddModal
          onClose={() => setShowVoiceAdd(false)}
          onSaved={handleSavedAction}
        />
      )}

      {showAccount && (
        <AccountModal
          onClose={() => setShowAccount(false)}
          onOpenPremium={() => {
            setShowAccount(false);
            setShowPremium(true);
          }}
          onOpenLegal={openLegalDoc}
        />
      )}

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onOpenFamily={() => {
            setShowSettings(false);
            setShowFamily(true);
          }}
          onOpenLegal={openLegalDoc}
        />
      )}

      {showFamily && (
        <FamilyModal
          onClose={() => setShowFamily(false)}
        />
      )}

      {showPremium && (
        <PremiumModal
          onClose={() => setShowPremium(false)}
          onOpenLegal={openLegalDoc}
        />
      )}

      {legalDocType && (
        <LegalModal
          docType={legalDocType}
          onClose={() => setLegalDocType(null)}
        />
      )}

      {showAssistant && (
        <AssistantModal
          isOpen={showAssistant}
          onClose={() => setShowAssistant(false)}
          onActionSuccess={() => {}}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </AuthProvider>
  );
}
