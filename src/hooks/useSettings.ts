import { useState, useEffect } from 'react';

import { Settings } from '../types';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>({ winRatio: 0.3 });

  useEffect(() => {
    // Load settings from localStorage
    const settingsKey = 'global_settings';
    
    const raw = localStorage.getItem(settingsKey);
    let localSettings = raw ? JSON.parse(raw) : null;
    
    if (!localSettings) {
      localSettings = { winRatio: 0.3 };
      localStorage.setItem(settingsKey, JSON.stringify(localSettings));
    }
    
    setSettings(localSettings);

    // Poll for changes
    const interval = setInterval(() => {
      const updatedRaw = localStorage.getItem(settingsKey);
      const updatedSettings = updatedRaw ? JSON.parse(updatedRaw) : { winRatio: 0.3 };
      if (JSON.stringify(updatedSettings) !== JSON.stringify(localSettings)) {
        setSettings(updatedSettings);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return settings;
}
