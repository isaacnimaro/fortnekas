import React, { useState, useEffect } from 'react';
import { useVentureData } from '../hooks/useVentureData';
import { 
  ShieldAlert, CheckCircle, Save, Loader2, LogOut, Plus, Trash2, 
  Mail, Phone, Calendar, Briefcase, Inbox, MessageSquare, AlertCircle
} from 'lucide-react';
import './Admin.css';

const Admin = () => {
  const { ventures, loading: hookLoading, error: hookError } = useVentureData();
  const [passcode, setPasscode] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  
  // Selected venture tab: 'fnhf' | 'divan' | 'flora' | 'leads'
  const [activeTab, setActiveTab] = useState('fnhf');
  
  // Current edited form state
  const [formData, setFormData] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState({ text: '', type: '' }); // type: 'success' | 'error'

  // Leads state
  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsError, setLeadsError] = useState('');

  // Pre-load form data once ventures are loaded
  useEffect(() => {
    if (ventures && ventures[activeTab] && !formData) {
      setFormData(JSON.parse(JSON.stringify(ventures[activeTab])));
    }
  }, [ventures, activeTab, formData]);

  // Handle tab change
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'leads') {
      fetchLeads();
    } else if (ventures && ventures[tabId]) {
      setFormData(JSON.parse(JSON.stringify(ventures[tabId])));
    }
    setSaveMessage({ text: '', type: '' });
  };

  // Login authentication
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_BASE}/api/verify-passcode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode })
      });
      const data = await response.json();
      if (data.success) {
        setIsAuthenticated(true);
        localStorage.setItem('fort_nekas_auth', passcode);
      } else {
        setAuthError('Access Denied. Invalid Passcode.');
      }
    } catch (err) {
      setAuthError('Connection error. Is the backend running?');
    } finally {
      setAuthLoading(false);
    }
  };

  // Auto-login from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('fort_nekas_auth');
    if (saved) {
      setPasscode(saved);
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch leads
  const fetchLeads = async () => {
    if (!passcode) return;
    setLeadsLoading(true);
    setLeadsError('');
    try {
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_BASE}/api/leads?passcode=${encodeURIComponent(passcode)}`);
      const data = await response.json();
      if (response.ok) {
        setLeads(data);
      } else {
        setLeadsError(data.error || 'Failed to load leads.');
      }
    } catch (err) {
      setLeadsError('Network error. Failed to communicate with core.');
    } finally {
      setLeadsLoading(false);
    }
  };

  // Fetch leads on mount / login
  useEffect(() => {
    if (isAuthenticated) {
      fetchLeads();
    }
  }, [isAuthenticated]);

  // WebSocket connection for real-time Leads updates
  useEffect(() => {
    if (!isAuthenticated || !passcode) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const defaultWs = `${protocol}//${window.location.host}/ws`;
    const wsUrl = import.meta.env.VITE_WS_URL || defaultWs;
    let ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'NEW_LEAD') {
          setLeads(prev => {
            // Avoid duplicates
            if (prev.some(l => l.id === message.lead.id)) return prev;
            return [message.lead, ...prev];
          });
        } else if (message.type === 'LEAD_DELETED') {
          setLeads(prev => prev.filter(l => l.id !== message.leadId));
        }
      } catch (err) {
        console.error('Error handling WebSocket message in Admin:', err);
      }
    };

    ws.onerror = (err) => {
      console.error('WS Connection error in Admin dashboard:', err);
    };

    return () => {
      ws.close();
    };
  }, [isAuthenticated, passcode]);

  const handleLogout = () => {
    localStorage.removeItem('fort_nekas_auth');
    setIsAuthenticated(false);
    setPasscode('');
    setFormData(null);
    setLeads([]);
  };

  // Form handlers
  const handleOverviewChange = (e) => {
    setFormData(prev => ({
      ...prev,
      overview: e.target.value
    }));
  };

  const handleStatValueChange = (index, value) => {
    setFormData(prev => {
      const newStats = [...prev.stats];
      newStats[index] = { ...newStats[index], value };
      return { ...prev, stats: newStats };
    });
  };

  // Chart data handlers
  const handleChartPointChange = (index, field, value) => {
    setFormData(prev => {
      const newChart = [...prev.chartData];
      newChart[index] = { 
        ...newChart[index], 
        [field]: field === 'value' ? parseFloat(value) || 0 : value 
      };
      return { ...prev, chartData: newChart };
    });
  };

  const addChartPoint = () => {
    setFormData(prev => ({
      ...prev,
      chartData: [...prev.chartData, { name: '2025', value: 100 }]
    }));
  };

  const deleteChartPoint = (index) => {
    setFormData(prev => {
      const newChart = prev.chartData.filter((_, i) => i !== index);
      return { ...prev, chartData: newChart };
    });
  };

  // Delete specific lead
  const handleDeleteLead = async (leadId) => {
    if (!window.confirm('Are you sure you want to permanently delete this session booking request?')) return;
    try {
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_BASE}/api/leads/${leadId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setLeads(prev => prev.filter(l => l.id !== leadId));
      } else {
        alert(data.error || 'Failed to delete strategy session request.');
      }
    } catch (err) {
      alert('Network error. Failed to delete lead.');
    }
  };

  // Submit changes
  const handlePublish = async () => {
    if (!formData) return;
    setSaveLoading(true);
    setSaveMessage({ text: '', type: '' });

    try {
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_BASE}/api/ventures`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passcode,
          id: activeTab,
          updatedData: formData
        })
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setSaveMessage({ text: 'Changes published successfully in real-time!', type: 'success' });
        setFormData(result.venture);
      } else {
        setSaveMessage({ text: result.error || 'Failed to publish changes.', type: 'error' });
      }
    } catch (err) {
      setSaveMessage({ text: 'Network error. Could not connect to API.', type: 'error' });
    } finally {
      setSaveLoading(false);
    }
  };

  // Format date helper
  const formatDate = (isoStr) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (err) {
      return isoStr;
    }
  };

  // Get color for specific interest tags
  const getInterestTagStyles = (interest) => {
    if (interest.includes('Hedge Fund')) {
      return { border: '1px solid rgba(255, 140, 43, 0.3)', background: 'rgba(255, 140, 43, 0.08)', color: '#FF8C2B' };
    }
    if (interest.includes('Divan')) {
      return { border: '1px solid rgba(245, 176, 65, 0.3)', background: 'rgba(245, 176, 65, 0.08)', color: '#F5B041' };
    }
    if (interest.includes('Flora')) {
      return { border: '1px solid rgba(27, 67, 50, 0.4)', background: 'rgba(27, 67, 50, 0.15)', color: '#4E9F3D' };
    }
    return { border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#9ca3af' };
  };

  // Render Login Screen
  if (!isAuthenticated) {
    return (
      <div className="admin-login-page">
        <div className="login-overlay"></div>
        <div className="login-card glass-card">
          <div className="login-logo-header">
            <h2>FORT NEKAS CO.</h2>
            <p>Administrative Terminal</p>
          </div>
          <form onSubmit={handleLogin} className="login-form">
            <div className="input-group">
              <label htmlFor="passcode">Enter Terminal Passcode</label>
              <input
                id="passcode"
                type="password"
                placeholder="••••••••••••"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
            {authError && (
              <div className="auth-error animate-shake">
                <ShieldAlert size={18} />
                <span>{authError}</span>
              </div>
            )}
            <button type="submit" className="btn-primary login-btn" disabled={authLoading}>
              {authLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Authenticating...
                </>
              ) : (
                'Access Terminal'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (hookLoading) {
    return (
      <div className="admin-loading-screen">
        <Loader2 size={48} className="animate-spin text-primary" />
        <p>Connecting to Fort Nekas Core...</p>
      </div>
    );
  }

  const ventureAccent = activeTab !== 'leads' && formData ? formData.accentColor : 'var(--color-primary)';

  return (
    <div className="admin-dashboard-page">
      <div className="admin-header">
        <div className="container admin-header-content">
          <div>
            <h1>Administrative Console</h1>
            <p>Real-Time Operations & Metrics Broadcasting</p>
          </div>
          <button className="logout-btn btn-secondary" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="container admin-container">
        {/* Navigation Sidebar */}
        <div className="admin-sidebar glass-card">
          <h3>Venture Management</h3>
          <div className="admin-tabs">
            <button 
              className={`admin-tab-btn ${activeTab === 'fnhf' ? 'active' : ''}`}
              onClick={() => handleTabChange('fnhf')}
            >
              Hedge Fund
            </button>
            <button 
              className={`admin-tab-btn ${activeTab === 'divan' ? 'active' : ''}`}
              onClick={() => handleTabChange('divan')}
            >
              Divan (Real Estate)
            </button>
            <button 
              className={`admin-tab-btn ${activeTab === 'flora' ? 'active' : ''}`}
              onClick={() => handleTabChange('flora')}
            >
              Flora & The Fauns
            </button>
            
            <div className="sidebar-divider"></div>
            
            <button 
              className={`admin-tab-btn leads-tab-btn ${activeTab === 'leads' ? 'active' : ''}`}
              onClick={() => handleTabChange('leads')}
            >
              <Inbox size={16} /> Inbox (Strategy Leads)
              {leads.length > 0 && (
                <span className="leads-badge-count">{leads.length}</span>
              )}
            </button>
          </div>
        </div>

        {/* Edit Panel / Leads List */}
        {activeTab === 'leads' ? (
          <div className="admin-main glass-card" style={{ '--accent-glow': 'rgba(255,255,255,0.03)' }}>
            <div className="admin-panel-header">
              <h2>Strategy Session Leads Inbox</h2>
              <p>Consultation requests submitted from the /book-call portal. Connected in real-time.</p>
            </div>

            <div className="admin-panel-body">
              {leadsLoading ? (
                <div className="leads-loading-wrapper">
                  <Loader2 size={32} className="animate-spin" />
                  <p>Loading session leads...</p>
                </div>
              ) : leadsError ? (
                <div className="leads-error-wrapper">
                  <AlertCircle size={24} />
                  <p>{leadsError}</p>
                </div>
              ) : leads.length === 0 ? (
                <div className="leads-empty-state">
                  <Inbox size={64} strokeWidth={1} />
                  <h3>Inbox is Clear</h3>
                  <p>No strategy sessions have been requested yet. Live submissions will appear here instantly.</p>
                </div>
              ) : (
                <div className="leads-list">
                  {leads.map((lead) => (
                    <div key={lead.id} className="lead-card glass-card">
                      <div className="lead-card-header">
                        <div className="lead-client-info">
                          <h4>{lead.name}</h4>
                          <span className="lead-timestamp">
                            <Calendar size={12} /> {formatDate(lead.timestamp)}
                          </span>
                        </div>
                        <div className="lead-card-actions">
                          <span className="lead-tag" style={getInterestTagStyles(lead.interest)}>
                            <Briefcase size={12} /> {lead.interest}
                          </span>
                          <button 
                            className="lead-delete-btn" 
                            onClick={() => handleDeleteLead(lead.id)}
                            title="Delete Lead"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="lead-card-body">
                        <div className="lead-contact-details">
                          <a href={`mailto:${lead.email}`} className="lead-contact-item">
                            <Mail size={14} /> <span>{lead.email}</span>
                          </a>
                          {lead.phone && (
                            <a href={`tel:${lead.phone}`} className="lead-contact-item">
                              <Phone size={14} /> <span>{lead.phone}</span>
                            </a>
                          )}
                        </div>

                        {lead.message && (
                          <div className="lead-message-box">
                            <MessageSquare size={14} className="message-icon" />
                            <p>{lead.message}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          formData && (
            <div className="admin-main glass-card" style={{ '--accent-glow': ventureAccent }}>
              <div className="admin-panel-header">
                <h2>Editing: <span style={{ color: ventureAccent }}>{formData.title}</span></h2>
                <p>{formData.subtitle}</p>
              </div>

              <div className="admin-panel-body">
                {/* Strategic Overview */}
                <div className="form-section">
                  <h3>Strategic Overview</h3>
                  <div className="input-group">
                    <textarea
                      rows={4}
                      value={formData.overview || ''}
                      onChange={handleOverviewChange}
                      placeholder="Describe this venture's core strategic operations..."
                    />
                  </div>
                </div>

                {/* Metrics */}
                <div className="form-section">
                  <h3>Key Metrics</h3>
                  <p className="section-subtitle">Real-time indicators displayed prominently on index cards and stats sheets.</p>
                  <div className="metrics-editor-grid">
                    {formData.stats && formData.stats.map((stat, idx) => (
                      <div key={idx} className="metric-edit-row">
                        <label>{stat.label}</label>
                        <input
                          type="text"
                          value={stat.value}
                          onChange={(e) => handleStatValueChange(idx, e.target.value)}
                          placeholder="e.g. $450M or +18.4%"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Historical Growth Chart */}
                <div className="form-section">
                  <div className="section-header-row">
                    <h3>Historical Growth Coordinates</h3>
                    <button type="button" className="btn-secondary add-point-btn" onClick={addChartPoint}>
                      <Plus size={16} /> Add Year
                    </button>
                  </div>
                  <p className="section-subtitle">Data points feeding the interactive visual growth chart.</p>
                  
                  <div className="chart-points-list">
                    {formData.chartData && formData.chartData.map((point, idx) => (
                      <div key={idx} className="chart-point-row">
                        <div className="point-input">
                          <label>Label (Year)</label>
                          <input
                            type="text"
                            value={point.name}
                            onChange={(e) => handleChartPointChange(idx, 'name', e.target.value)}
                            placeholder="2024"
                          />
                        </div>
                        <div className="point-input">
                          <label>Value (Growth Index)</label>
                          <input
                            type="number"
                            value={point.value}
                            onChange={(e) => handleChartPointChange(idx, 'value', e.target.value)}
                            placeholder="310"
                          />
                        </div>
                        <button 
                          type="button" 
                          className="delete-point-btn"
                          onClick={() => deleteChartPoint(idx)}
                          title="Delete Point"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Save Actions */}
                <div className="admin-actions">
                  {saveMessage.text && (
                    <div className={`save-status-msg ${saveMessage.type}`}>
                      {saveMessage.type === 'success' ? <CheckCircle size={18} /> : <ShieldAlert size={18} />}
                      <span>{saveMessage.text}</span>
                    </div>
                  )}

                  <button 
                    type="button" 
                    className="btn-primary publish-btn" 
                    onClick={handlePublish}
                    disabled={saveLoading}
                    style={{ backgroundColor: ventureAccent }}
                  >
                    {saveLoading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" /> Publishing Changes...
                      </>
                    ) : (
                      <>
                        <Save size={18} /> Publish Live Data
                      </>
                    )}
                  </button>
                </div>

              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default Admin;
