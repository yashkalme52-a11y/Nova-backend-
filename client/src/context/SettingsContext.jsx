import React, { createContext, useContext, useState, useEffect } from 'react';
import { getTranslation } from '../i18n';
import { api } from '../api';
import { useAuth } from './AuthContext';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    language: 'en',
    theme: 'dark',
    currency: 'USD',
    time_format: '12h',
    timezone: 'UTC',
    first_day_of_week: 'monday'
  });

  useEffect(() => {
    if (user) {
      api.getSettings().then(res => {
        if (res.settings) {
          setSettings(res.settings);
        }
      }).catch(console.error);
    }
  }, [user]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme || 'dark');
    const t = getTranslation(settings.language);
    document.documentElement.dir = t.dir || 'ltr';
    document.documentElement.lang = settings.language || 'en';
  }, [settings.theme, settings.language]);

  const updateSettings = async (newFields) => {
    const updated = { ...settings, ...newFields };
    setSettings(updated);
    if (user) {
      try {
        await api.updateSettings(newFields);
      } catch (err) {
        console.error('Failed to sync settings with backend:', err);
      }
    }
  };

  const t = getTranslation(settings.language);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, t }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
