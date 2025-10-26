import React, { useState, useEffect } from 'react';
import './Popup.css';

const Popup = () => {
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summaries'); // 'summaries' or 'settings'
  const [apiKey, setApiKey] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [saveStatus, setSaveStatus] = useState('');

  useEffect(() => {
    loadSummaries();
    loadApiKey();
  }, []);

  const loadSummaries = () => {
    setLoading(true);
    chrome.runtime.sendMessage({ action: 'getSummaries' }, (response) => {
      if (response && response.summaries) {
        setSummaries(response.summaries);
      }
      setLoading(false);
    });
  };

  const loadApiKey = () => {
    chrome.runtime.sendMessage({ action: 'getApiKey' }, (response) => {
      if (response && response.apiKey) {
        setApiKey(response.apiKey);
        setApiKeyInput(response.apiKey);
      }
    });
  };

  const handleDelete = (id, event) => {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this summary?')) {
      chrome.runtime.sendMessage({ action: 'deleteSummary', id }, (response) => {
        if (response && response.success) {
          loadSummaries();
        }
      });
    }
  };

  const handleClearAll = () => {
    if (summaries.length === 0) return;

    if (confirm('Are you sure you want to clear all summaries? This cannot be undone.')) {
      chrome.runtime.sendMessage({ action: 'clearAllSummaries' }, (response) => {
        if (response && response.success) {
          loadSummaries();
        }
      });
    }
  };

  const handleViewSummary = (url) => {
    chrome.tabs.create({ url });
  };

  const handleSaveApiKey = () => {
    if (!apiKeyInput.trim()) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 2000);
      return;
    }

    chrome.runtime.sendMessage({ action: 'saveApiKey', apiKey: apiKeyInput }, (response) => {
      if (response && response.success) {
        setApiKey(apiKeyInput);
        setSaveStatus('success');
        setTimeout(() => setSaveStatus(''), 2000);
      }
    });
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const truncateUrl = (url) => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname + urlObj.pathname.substring(0, 30) + (urlObj.pathname.length > 30 ? '...' : '');
    } catch {
      return url.substring(0, 40) + (url.length > 40 ? '...' : '');
    }
  };

  const maskApiKey = (key) => {
    if (!key || key.length < 8) return '••••••••••••••••';
    return key.substring(0, 7) + '••••••••' + key.substring(key.length - 4);
  };

  return (
    <div className="explainx-popup">
      <div className="popup-header">
        <div className="header-content">
          <div className="logo-icon">E</div>
          <h1 className="header-title">Explainx</h1>
        </div>
        <p className="header-subtitle">AI-powered page summaries</p>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <button
          className={`tab-btn ${activeTab === 'summaries' ? 'active' : ''}`}
          onClick={() => setActiveTab('summaries')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"></path>
            <polyline points="17 21 17 13 7 13 7 21"></polyline>
            <polyline points="7 3 7 8 15 8"></polyline>
          </svg>
          Summaries
        </button>
        <button
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M12 1v6m0 6v6m9-9h-6m-6 0H3"></path>
          </svg>
          Settings
        </button>
      </div>

      {activeTab === 'summaries' ? (
        <>
          <div className="stats-bar">
            <div className="stats-info">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"></path>
                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                <polyline points="7 3 7 8 15 8"></polyline>
              </svg>
              <span className="stats-count">{summaries.length}</span>
              <span>{summaries.length === 1 ? 'Summary' : 'Summaries'}</span>
            </div>
            {summaries.length > 0 && (
              <button className="clear-all-btn" onClick={handleClearAll}>
                Clear All
              </button>
            )}
          </div>

          <div className="summaries-container">
            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <p className="loading-text">Loading summaries...</p>
              </div>
            ) : summaries.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path fill="currentColor" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm4 18H6V4h7v5h5v11z" />
                  </svg>
                </div>
                <h2 className="empty-title">No summaries yet</h2>
                <p className="empty-description">
                  Visit any webpage and click the Explainx button in the top right corner to create your first AI-powered summary!
                </p>
              </div>
            ) : (
              summaries.map((summary) => (
                <div key={summary.id} className="summary-card" onClick={() => handleViewSummary(summary.url)}>
                  <div className="summary-header">
                    <h3 className="summary-title">{summary.title || 'Untitled Page'}</h3>
                    <button
                      className="delete-btn"
                      onClick={(e) => handleDelete(summary.id, e)}
                      aria-label="Delete summary"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                      </svg>
                    </button>
                  </div>
                  <div className="summary-url">{truncateUrl(summary.url)}</div>
                  <div className="summary-preview">{summary.summary}</div>
                  <div className="summary-footer">
                    <span className="summary-date">{formatDate(summary.timestamp)}</span>
                    <button className="view-btn" onClick={(e) => {
                      e.stopPropagation();
                      handleViewSummary(summary.url);
                    }}>
                      Visit Page
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="settings-container">
          <div className="settings-section">
            <h3 className="settings-title">OpenAI API Configuration</h3>
            <p className="settings-description">
              Enter your OpenAI API key to enable AI-powered summaries. Your key is stored locally and never shared.
            </p>

            <div className="api-key-input-group">
              <label htmlFor="api-key-input" className="input-label">API Key</label>
              <input
                id="api-key-input"
                type="password"
                className="api-key-input"
                placeholder="sk-..."
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
              />
              <button
                className="save-api-key-btn"
                onClick={handleSaveApiKey}
              >
                Save API Key
              </button>
            </div>

            {saveStatus === 'success' && (
              <div className="status-message success">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                API key saved successfully!
              </div>
            )}

            {saveStatus === 'error' && (
              <div className="status-message error">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                Please enter a valid API key
              </div>
            )}

            {apiKey && (
              <div className="api-key-status">
                <div className="status-badge active">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  API Key Configured
                </div>
                <div className="masked-key">{maskApiKey(apiKey)}</div>
              </div>
            )}

            <div className="settings-info">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              <div>
                <strong>Get your API key:</strong> Visit{' '}
                <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer">
                  platform.openai.com/api-keys
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Popup;
