import React, { useState } from 'react';
import { Radio, Camera, ExternalLink, Activity } from 'lucide-react';

export default function LivePlayer({ camera, streamSrc = 'okam_main' }) {
  const [activeStream, setActiveStream] = useState(streamSrc);
  const [snapshotLoading, setSnapshotLoading] = useState(false);

  const hostname = window.location.hostname || 'localhost';
  const streamUrl = `http://${hostname}:1984/stream.html?src=${activeStream}`;

  const takeSnapshot = async () => {
    setSnapshotLoading(true);
    try {
      const response = await fetch(`http://${hostname}:1984/api/frame.jpeg?src=${activeStream}&t=${Date.now()}`);
      if (!response.ok) throw new Error('Fotoğraf alınamadı');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sentrya_snapshot_${new Date().toISOString().replace(/[:.]/g, '-')}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Snapshot error:', e);
      alert('Fotoğraf çekilemedi: ' + e.message);
    } finally {
      setSnapshotLoading(false);
    }
  };

  return (
    <div className="video-viewport">
      {/* Floating Top Header Controls Bar */}
      <div className="video-hud-top">
        {/* Stream Badges */}
        <div className="hud-pill">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div className="live-dot" />
            <span style={{ color: '#10b981', fontWeight: 800, letterSpacing: '0.05em' }}>CANLI</span>
          </div>
          <span style={{ color: '#475569' }}>|</span>
          <span style={{ color: '#f8fafc', fontWeight: 600 }}>
            {camera?.name || 'Salon Kamerası (OKAM 3038)'}
          </span>
          <span style={{ color: '#475569' }}>|</span>
          <span style={{ color: '#38bdf8', fontFamily: 'monospace', fontWeight: 600 }}>
            {activeStream === 'okam_main' ? '3MP (2304x1296) · 15fps' : '360p (SD) · 15fps'}
          </span>
        </div>

        {/* Action Controls */}
        <div className="hud-actions">
          {/* Quality Switcher */}
          <div style={{
            display: 'flex',
            backgroundColor: 'rgba(13, 19, 34, 0.9)',
            backdropFilter: 'blur(8px)',
            borderRadius: '8px',
            padding: '3px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <button
              onClick={() => setActiveStream('okam_main')}
              className="btn"
              style={{
                backgroundColor: activeStream === 'okam_main' ? '#0284c7' : 'transparent',
                color: activeStream === 'okam_main' ? '#ffffff' : '#94a3b8',
                padding: '4px 10px',
                fontSize: '11px',
                borderRadius: '6px'
              }}
            >
              HD 3MP
            </button>
            <button
              onClick={() => setActiveStream('okam_sub')}
              className="btn"
              style={{
                backgroundColor: activeStream === 'okam_sub' ? '#0284c7' : 'transparent',
                color: activeStream === 'okam_sub' ? '#ffffff' : '#94a3b8',
                padding: '4px 10px',
                fontSize: '11px',
                borderRadius: '6px'
              }}
            >
              SD 360p
            </button>
          </div>

          {/* Snapshot Button */}
          <button
            onClick={takeSnapshot}
            disabled={snapshotLoading}
            className="btn btn-secondary"
            style={{ fontSize: '11px', padding: '6px 12px' }}
          >
            <Camera size={14} color="#38bdf8" />
            <span>{snapshotLoading ? 'Alınıyor...' : 'Fotoğraf'}</span>
          </button>

          {/* External Tab Link */}
          <a
            href={streamUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
            title="Akışı tam ekranda yeni sekmede aç"
            style={{ width: '32px', height: '32px', padding: 0 }}
          >
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Video Iframe (Direct go2rtc) */}
      <iframe
        key={activeStream}
        src={streamUrl}
        title="SENTRYA Camera Live Stream"
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
          backgroundColor: '#000'
        }}
        allow="microphone; camera; autoplay; fullscreen"
      />

      {/* Bottom Info HUD */}
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '14px',
        right: '14px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 30
      }}>
        <div style={{
          backgroundColor: 'rgba(13, 19, 34, 0.85)',
          backdropFilter: 'blur(8px)',
          padding: '4px 10px',
          borderRadius: '6px',
          border: '1px solid rgba(255,255,255,0.06)',
          fontSize: '11px',
          fontFamily: 'monospace',
          color: '#94a3b8'
        }}>
          H.264 Main · G.711 PCMA 8kHz · Çift Yönlü Ses
        </div>

        <div style={{
          backgroundColor: 'rgba(13, 19, 34, 0.85)',
          backdropFilter: 'blur(8px)',
          padding: '4px 10px',
          borderRadius: '6px',
          border: '1px solid rgba(255,255,255,0.06)',
          fontSize: '11px',
          fontFamily: 'monospace',
          color: '#10b981',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <Activity size={12} />
          <span>WebRTC Canlı (~120ms)</span>
        </div>
      </div>
    </div>
  );
}
