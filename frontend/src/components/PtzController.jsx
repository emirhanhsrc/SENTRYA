import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Square, 
  Home, 
  Sun, 
  Moon, 
  Bookmark, 
  Compass, 
  Gauge,
  RotateCcw
} from 'lucide-react';
import { cameraService } from '../services/api';

export default function PtzController({ cameraId = 'okam-3038-default' }) {
  const [speed, setSpeed] = useState(0.5);
  const [activeDir, setActiveDir] = useState(null);
  const [irMode, setIrMode] = useState('AUTO');
  const [actionStatus, setActionStatus] = useState('');
  const holdTimerRef = useRef(null);
  const isHoldingRef = useRef(false);

  useEffect(() => {
    cameraService.getImaging(cameraId)
      .then(data => {
        if (data.ircutfilter) setIrMode(data.ircutfilter);
      })
      .catch(err => console.warn('Imaging load error:', err));
  }, [cameraId]);

  const flashStatus = (msg) => {
    setActionStatus(msg);
    setTimeout(() => setActionStatus(''), 2500);
  };

  const handleStep = (pan, tilt, dirName) => {
    setActiveDir(dirName);
    const stepMultiplier = Math.max(0.15, speed * 0.4);
    cameraService.relativePtz(cameraId, pan * stepMultiplier, tilt * stepMultiplier)
      .then(() => flashStatus(`${dirName} adım atıldı`))
      .catch(err => flashStatus('Hata: ' + err.message))
      .finally(() => {
        setTimeout(() => setActiveDir(null), 300);
      });
  };

  const handleMouseDown = (pan, tilt, dirName) => {
    isHoldingRef.current = false;
    holdTimerRef.current = setTimeout(() => {
      isHoldingRef.current = true;
      setActiveDir(dirName);
      cameraService.movePtz(cameraId, pan * speed, tilt * speed)
        .then(() => flashStatus(`${dirName} sürekli dönüyor...`))
        .catch(err => console.error(err));
    }, 350);
  };

  const handleMouseUp = (pan, tilt, dirName) => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    if (isHoldingRef.current) {
      isHoldingRef.current = false;
      setActiveDir(null);
      cameraService.stopPtz(cameraId).catch(err => console.error(err));
    } else {
      handleStep(pan, tilt, dirName);
    }
  };

  const stopMove = () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    isHoldingRef.current = false;
    setActiveDir(null);
    cameraService.stopPtz(cameraId)
      .then(() => flashStatus('Motor durduruldu'))
      .catch(err => console.error(err));
  };

  const handleHome = () => {
    cameraService.gotoHome(cameraId)
      .then(() => flashStatus('Kamera merkeze hizalandı'))
      .catch(err => flashStatus('Hata: ' + err.message));
  };

  const handleSetHome = () => {
    cameraService.setHome(cameraId)
      .then(() => flashStatus('Mevcut açı merkez olarak kaydedildi'))
      .catch(err => flashStatus('Hata: ' + err.message));
  };

  const handleSetIr = (mode) => {
    setIrMode(mode);
    cameraService.setIrCut(cameraId, mode)
      .then(() => flashStatus(`Gece Modu: ${mode}`))
      .catch(err => flashStatus('IR ayar hatası: ' + err.message));
  };

  const handlePreset = (token) => {
    cameraService.gotoPreset(cameraId, token)
      .then(() => flashStatus(`${token} konumuna gidildi`))
      .catch(err => flashStatus('Preset hatası: ' + err.message));
  };

  const handleSavePreset = (name) => {
    cameraService.savePreset(cameraId, name)
      .then(res => flashStatus(`${name} hafızaya alındı (${res.token})`))
      .catch(err => flashStatus('Kayıt hatası: ' + err.message));
  };

  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass size={18} color="#38bdf8" />
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#f8fafc' }}>
              PTZ Motor Kontrolü
            </h4>
            <p style={{ fontSize: '10px', color: '#64748b' }}>Tek tıkla adım · Basılı tutarak sürekli dönüş</p>
          </div>
        </div>
        <span style={{ fontSize: '10px', fontFamily: 'monospace', fontWeight: 700, color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', padding: '2px 8px', borderRadius: '4px' }}>
          ONVIF 2.42
        </span>
      </div>

      {/* D-Pad Matrix & Home */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', margin: '20px 0' }}>
        {/* 3x3 D-Pad */}
        <div className="dpad-container">
          <div />
          {/* UP */}
          <button
            title="Yukarı (Tilt Up)"
            onMouseDown={() => handleMouseDown(0, 1, 'YUKARI')}
            onMouseUp={() => handleMouseUp(0, 1, 'YUKARI')}
            onTouchStart={() => handleMouseDown(0, 1, 'YUKARI')}
            onTouchEnd={() => handleMouseUp(0, 1, 'YUKARI')}
            className={`dpad-btn ${activeDir === 'YUKARI' ? 'active' : ''}`}
          >
            <ChevronUp size={28} />
          </button>
          <div />

          {/* LEFT */}
          <button
            title="Sola (Pan Left)"
            onMouseDown={() => handleMouseDown(-1, 0, 'SOL')}
            onMouseUp={() => handleMouseUp(-1, 0, 'SOL')}
            onTouchStart={() => handleMouseDown(-1, 0, 'SOL')}
            onTouchEnd={() => handleMouseUp(-1, 0, 'SOL')}
            className={`dpad-btn ${activeDir === 'SOL' ? 'active' : ''}`}
          >
            <ChevronLeft size={28} />
          </button>

          {/* STOP */}
          <button
            title="Motoru Durdur"
            onClick={stopMove}
            className="dpad-btn dpad-stop"
          >
            <Square size={16} />
          </button>

          {/* RIGHT */}
          <button
            title="Sağa (Pan Right)"
            onMouseDown={() => handleMouseDown(1, 0, 'SAĞ')}
            onMouseUp={() => handleMouseUp(1, 0, 'SAĞ')}
            onTouchStart={() => handleMouseDown(1, 0, 'SAĞ')}
            onTouchEnd={() => handleMouseUp(1, 0, 'SAĞ')}
            className={`dpad-btn ${activeDir === 'SAĞ' ? 'active' : ''}`}
          >
            <ChevronRight size={28} />
          </button>

          <div />
          {/* DOWN */}
          <button
            title="Aşağı (Tilt Down)"
            onMouseDown={() => handleMouseDown(0, -1, 'AŞAĞI')}
            onMouseUp={() => handleMouseUp(0, -1, 'AŞAĞI')}
            onTouchStart={() => handleMouseDown(0, -1, 'AŞAĞI')}
            onTouchEnd={() => handleMouseUp(0, -1, 'AŞAĞI')}
            className={`dpad-btn ${activeDir === 'AŞAĞI' ? 'active' : ''}`}
          >
            <ChevronDown size={28} />
          </button>
          <div />
        </div>

        {/* Home & Centering buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            onClick={handleHome}
            className="btn btn-secondary"
            style={{ width: '130px', justifyContent: 'flex-start' }}
          >
            <Home size={15} color="#38bdf8" />
            <span>Merkeze Dön</span>
          </button>

          <button
            onClick={handleSetHome}
            className="btn btn-secondary"
            style={{ width: '130px', justifyContent: 'flex-start', fontSize: '11px', color: '#94a3b8' }}
          >
            <RotateCcw size={13} />
            <span>Açıyı Merkez Yap</span>
          </button>
        </div>
      </div>

      {/* Speed Slider */}
      <div style={{
        backgroundColor: '#090e1a',
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.06)',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontWeight: 600 }}>
            <Gauge size={14} color="#38bdf8" />
            Dönüş Hızı & Adım Oranı
          </span>
          <span style={{ fontFamily: 'monospace', color: '#38bdf8', fontWeight: 800 }}>
            %{Math.round(speed * 100)}
          </span>
        </div>
        <input
          type="range"
          min="0.1"
          max="1.0"
          step="0.1"
          value={speed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          style={{
            width: '100%',
            accentColor: '#0284c7',
            cursor: 'pointer',
            height: '6px',
            backgroundColor: '#1e293b',
            borderRadius: '4px'
          }}
        />
      </div>

      {/* Night Vision / IR Controls */}
      <div style={{ marginBottom: '16px' }}>
        <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '8px' }}>
          Gece Görüşü / IR Cut Modu
        </span>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '8px',
          backgroundColor: '#090e1a',
          padding: '4px',
          borderRadius: '10px',
          border: '1px solid rgba(255,255,255,0.06)'
        }}>
          <button
            onClick={() => handleSetIr('AUTO')}
            className="btn"
            style={{
              backgroundColor: irMode === 'AUTO' ? '#0284c7' : 'transparent',
              color: irMode === 'AUTO' ? '#fff' : '#94a3b8',
              padding: '6px 0',
              fontSize: '11px'
            }}
          >
            Otomatik
          </button>
          <button
            onClick={() => handleSetIr('ON')}
            className="btn"
            style={{
              backgroundColor: irMode === 'ON' ? '#0284c7' : 'transparent',
              color: irMode === 'ON' ? '#fff' : '#94a3b8',
              padding: '6px 0',
              fontSize: '11px'
            }}
          >
            <Sun size={12} />
            Gündüz
          </button>
          <button
            onClick={() => handleSetIr('OFF')}
            className="btn"
            style={{
              backgroundColor: irMode === 'OFF' ? '#0284c7' : 'transparent',
              color: irMode === 'OFF' ? '#fff' : '#94a3b8',
              padding: '6px 0',
              fontSize: '11px'
            }}
          >
            <Moon size={12} />
            Gece IR
          </button>
        </div>
      </div>

      {/* Presets */}
      <div>
        <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '8px' }}>
          Hafızadaki Noktalar (Presets)
        </span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => handlePreset('PRESET_0')}
            className="btn btn-secondary"
            style={{ flex: 1, fontSize: '11px', padding: '8px' }}
          >
            Nokta 1 (Kapı)
          </button>
          <button
            onClick={() => handlePreset('PRESET_1')}
            className="btn btn-secondary"
            style={{ flex: 1, fontSize: '11px', padding: '8px' }}
          >
            Nokta 2 (Pencere)
          </button>
          <button
            onClick={() => handleSavePreset('Nokta_1')}
            className="btn btn-secondary"
            title="Mevcut açıyı Nokta 1 olarak kaydet"
            style={{ width: '38px', height: '38px', padding: 0 }}
          >
            <Bookmark size={15} color="#38bdf8" />
          </button>
        </div>
      </div>

      {/* Action Notification Status */}
      {actionStatus && (
        <div style={{
          marginTop: '14px',
          padding: '8px 12px',
          backgroundColor: '#0284c7',
          color: '#ffffff',
          borderRadius: '8px',
          fontSize: '11px',
          fontWeight: 700,
          textAlign: 'center',
          boxShadow: '0 4px 12px rgba(2,132,199,0.4)'
        }}>
          {actionStatus}
        </div>
      )}
    </div>
  );
}
