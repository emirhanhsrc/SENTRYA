import React from 'react';
import { Camera, Video, Sparkles, Film } from 'lucide-react';

export default function Navbar({ currentTab, setCurrentTab }) {
  const tabs = [
    { id: 'live', label: 'Canlı Konsol', icon: Video },
    { id: 'ai', label: 'Gemini Asistan', icon: Sparkles },
    { id: 'recordings', label: 'Kayıtlar', icon: Film },
  ];

  return (
    <header className="top-nav">
      {/* Brand */}
      <div className="brand-badge">
        <div className="brand-icon">
          <Camera size={20} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontWeight: 800, fontSize: '15px', letterSpacing: '-0.02em', color: '#f8fafc' }}>
              SENTRYA
            </span>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '2px 6px',
              borderRadius: '4px',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              color: '#10b981',
              border: '1px solid rgba(16, 185, 129, 0.3)'
            }}>
              PRO V2
            </span>
          </div>
          <p style={{ fontSize: '10px', color: '#64748b', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            AI Multimodal Security Hub
          </p>
        </div>
      </div>

      {/* Tabs */}
      <nav style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        backgroundColor: '#090e1a',
        padding: '4px',
        borderRadius: '10px',
        border: '1px solid rgba(255,255,255,0.06)'
      }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className="btn"
              style={{
                backgroundColor: isActive ? '#0284c7' : 'transparent',
                color: isActive ? '#ffffff' : '#94a3b8',
                boxShadow: isActive ? '0 0 14px rgba(2,132,199,0.4)' : 'none',
                padding: '6px 14px',
                fontSize: '12px'
              }}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Camera Live Status Badge */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: '#090e1a',
        padding: '6px 14px',
        borderRadius: '20px',
        border: '1px solid rgba(255,255,255,0.08)'
      }}>
        <div className="live-dot" />
        <span style={{ fontSize: '11px', fontFamily: 'monospace', color: '#cbd5e1', fontWeight: 600 }}>
          OKAM 3038 Online (192.168.1.113)
        </span>
      </div>
    </header>
  );
}
