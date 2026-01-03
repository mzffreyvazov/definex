import React, { useEffect, useState } from 'react';

const LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Russian',
  'Turkish', 'Azerbaijani', 'Japanese', 'Chinese', 'Korean', 'Arabic', 'Hindi',
  'Dutch', 'Polish', 'Swedish', 'Norwegian', 'Danish', 'Finnish', 'Greek',
  'Hebrew', 'Thai', 'Vietnamese', 'Indonesian', 'Czech', 'Romanian', 'Hungarian', 'Ukrainian'
];

const SOURCES = [
  { value: 'cambridge', label: 'Cambridge' },
  { value: 'merriam-webster', label: 'Merriam-Webster' },
  { value: 'gemini', label: 'Gemini AI' },
  { value: 'openrouter', label: 'OpenRouter' }
];

export function PopupApp() {
  const [site, setSite] = useState<string>('');
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [preferredSource, setPreferredSource] = useState<string>('cambridge');
  const [sourceLanguage, setSourceLanguage] = useState<string>('English');
  const [targetLanguage, setTargetLanguage] = useState<string>('none');

  useEffect(() => {
    // Load site-specific and global settings
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      const url = activeTab?.url ? new URL(activeTab.url) : null;
      const hostname = url?.hostname ?? '';
      setSite(hostname);

      chrome.storage.local.get({
        enabledSites: [],
        preferredSource: 'cambridge',
        sourceLanguage: 'English',
        targetLanguage: 'none'
      }, (data) => {
        const enabledSites: string[] = data.enabledSites || [];
        const isEnabled = hostname ? enabledSites.includes(hostname) : false;
        setEnabled(isEnabled);
        setPreferredSource(data.preferredSource);
        setSourceLanguage(data.sourceLanguage);
        setTargetLanguage(data.targetLanguage);
      });
    });
  }, []);

  const toggle = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      const url = activeTab?.url ? new URL(activeTab.url) : null;
      const hostname = url?.hostname ?? '';

      chrome.storage.local.get('enabledSites', (data) => {
        let enabledSites: string[] = data.enabledSites || [];
        const newEnabled = !enabled;

        if (newEnabled) {
          if (hostname && !enabledSites.includes(hostname)) enabledSites.push(hostname);
        } else {
          enabledSites = enabledSites.filter((s) => s !== hostname);
        }

        chrome.storage.local.set({ enabledSites }, () => {
          setEnabled(newEnabled);
          if (activeTab?.id) {
            chrome.tabs.sendMessage(activeTab.id, { type: 'siteToggle', enabled: newEnabled }).catch(() => {});
          }
        });
      });
    });
  };

  const handleSourceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setPreferredSource(value);
    chrome.storage.local.set({ preferredSource: value });
  };

  const handleSourceLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSourceLanguage(value);
    chrome.storage.local.set({ sourceLanguage: value });
  };

  const handleTargetLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setTargetLanguage(value);
    chrome.storage.local.set({ targetLanguage: value });
  };

  const isAI = preferredSource === 'gemini' || preferredSource === 'openrouter';

  return (
    <div className="popup-container">
      <div className="popup-header">
        <h1>DefineX</h1>
        <p className="subtitle">Dictionary & Translation</p>
      </div>
      <div className="popup-content">
        {/* Site Control */}
        <div className="control-container">
          <div className="control-body">
            <div className="toggle-group">
              <label htmlFor="enabled-switch" className="toggle-label">Enable on this site</label>
              <div className="toggle-switch">
                <input type="checkbox" id="enabled-switch" className="toggle-input" checked={!!enabled} onChange={toggle} />
                <label htmlFor="enabled-switch" className="toggle-slider"></label>
              </div>
            </div>
            <div className="status-badge">
              <span className={`status-text ${enabled ? 'enabled' : 'disabled'}`}>
                {enabled === null ? 'Checking...' : enabled ? 'Enabled on this site' : 'Disabled on this site'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Settings */}
        <div className="control-container" style={{ marginTop: 12 }}>
          <div className="control-header">
            <h3>Quick Settings</h3>
          </div>
          <div className="control-body">
            {/* Dictionary Source */}
            <div className="setting-group">
              <label className="setting-label">Dictionary Source</label>
              <select 
                className="setting-select" 
                value={preferredSource} 
                onChange={handleSourceChange}
              >
                {SOURCES.map(src => (
                  <option key={src.value} value={src.value}>{src.label}</option>
                ))}
              </select>
            </div>

            {/* Language Options - only for AI sources (Gemini/OpenRouter) */}
            {isAI && (
              <>
                <div className="setting-group">
                  <label className="setting-label">I'm learning</label>
                  <select 
                    className="setting-select" 
                    value={sourceLanguage} 
                    onChange={handleSourceLanguageChange}
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                <div className="setting-group">
                  <label className="setting-label">Translate to</label>
                  <select 
                    className="setting-select" 
                    value={targetLanguage} 
                    onChange={handleTargetLanguageChange}
                  >
                    <option value="none">No Translation</option>
                    {LANGUAGES.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {!isAI && (
              <p className="setting-hint">
                Switch to Gemini AI or OpenRouter for language options
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="popup-footer">
        <button className="settings-btn" onClick={() => chrome.runtime.openOptionsPage()}>
          <svg className="settings-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
          </svg>
          All Settings
        </button>
      </div>
    </div>
  );
}

