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
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Bell, 
  BellOff, 
  Lightbulb,
  Check,
  Navigation
} from 'lucide-react';
import { cameraService } from '../services/api';

export default function PtzController({ cameraId = 'okam-3038-default' }) {
  const [speed, setSpeed] = useState(0.5);
  const [activeDir, setActiveDir] = useState(null);
  const [irMode, setIrMode] = useState('AUTO');
  const [backlight, setBacklight] = useState(false);
  const [sirenActive, setSirenActive] = useState(false);
  const [actionStatus, setActionStatus] = useState('');
  const [savedPresets, setSavedPresets] = useState([]);
  
  const holdTimerRef = useRef(null);
  const isMovingRef = useRef(false);
  const pressStartTimeRef = useRef(0);

  const loadPresets = () => {
    cameraService.getPresets(cameraId)
      .then(data => {
        if (Array.isArray(data)) {
          setSavedPresets(data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadPresets();
    cameraService.getImaging(cameraId)
      .then(data => {
        if (data) {
          const mode = (data.ircutfilter || data['ırcutfilter'] || data.IrCutFilter || '').toUpperCase();
          if (mode) setIrMode(mode);
        }
      })
      .catch(err => console.warn('Imaging load error:', err));
  }, [cameraId]);

  // Global window release: stop motor if user releases mouse or finger anywhere
  useEffect(() => {
    const handleGlobalRelease = () => {
      if (isMovingRef.current) {
        isMovingRef.current = false;
        setActiveDir(null);
        cameraService.stopPtz(cameraId)
          .then(() => flashStatus('Motor durduruldu'))
          .catch(() => {});
      }
    };

    window.addEventListener('mouseup', handleGlobalRelease);
    window.addEventListener('touchend', handleGlobalRelease);
    window.addEventListener('pointerup', handleGlobalRelease);

    return () => {
      window.removeEventListener('mouseup', handleGlobalRelease);
      window.removeEventListener('touchend', handleGlobalRelease);
      window.removeEventListener('pointerup', handleGlobalRelease);
    };
  }, [cameraId]);

  const flashStatus = (msg) => {
    setActionStatus(msg);
    setTimeout(() => setActionStatus(''), 2500);
  };

  // Step Move: Single click relative rotation directly on camera motor
  const handleStep = (pan, tilt, dirName) => {
    setActiveDir(dirName);
    const stepMultiplier = Math.max(0.3, speed * 0.7);
    cameraService.relativePtz(cameraId, pan * stepMultiplier, tilt * stepMultiplier)
      .then(() => flashStatus(`Kamera ${dirName} yönüne adım attı`))
      .catch(err => flashStatus('Motor hatası: ' + err.message))
      .finally(() => {
        setTimeout(() => setActiveDir(null), 300);
      });
  };

  // Continuous Hold: Press down -> moves continuously; release -> stops immediately
  const handleStartHold = (pan, tilt, dirName) => {
    pressStartTimeRef.current = Date.now();
    setActiveDir(dirName);

    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);

    // After 160ms of holding, start continuous motor movement
    holdTimerRef.current = setTimeout(() => {
      isMovingRef.current = true;
      const velX = pan * Math.max(0.6, speed);
      const velY = tilt * Math.max(0.6, speed);
      cameraService.movePtz(cameraId, velX, velY)
        .then(() => flashStatus(`[BASILI TUTULUYOR] ${dirName} sürekli dönüyor...`))
        .catch(err => console.error('Continuous move error:', err));
    }, 160);
  };

  const handleEndHold = (pan, tilt, dirName) => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    const pressDuration = Date.now() - pressStartTimeRef.current;

    if (isMovingRef.current) {
      // Was actively moving continuously -> Stop motor immediately
      isMovingRef.current = false;
      setActiveDir(null);
      cameraService.stopPtz(cameraId)
        .then(() => flashStatus('Motor durduruldu'))
        .catch(err => console.error('Stop error:', err));
    } else if (pressDuration < 160) {
      // Was a quick tap/click -> Execute single discrete step
      handleStep(pan, tilt, dirName);
    } else {
      setActiveDir(null);
    }
  };

  // Zoom Step: Physical relative zoom on camera lens
  const handleZoom = (step, label) => {
    cameraService.zoomPtz(cameraId, step)
      .then(() => flashStatus(`Kamera ${label} uygulandı`))
      .catch(err => flashStatus('Zoom hatası: ' + err.message));
  };

  const stopMove = () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    isMovingRef.current = false;
    setActiveDir(null);
    cameraService.stopPtz(cameraId)
      .then(() => flashStatus('Motor acil durduruldu'))
      .catch(err => console.error(err));
  };

  const handleHome = () => {
    cameraService.gotoHome(cameraId)
      .then(() => flashStatus('Kamera fabrika merkez açısına döndü'))
      .catch(err => flashStatus('Hata: ' + err.message));
  };

  const handleSetHome = () => {
    cameraService.setHome(cameraId)
      .then(() => flashStatus('Mevcut açı yeni merkez olarak kaydedildi'))
      .catch(err => flashStatus('Hata: ' + err.message));
  };

  const handleSetIr = (mode) => {
    setIrMode(mode);
    cameraService.setIrCut(cameraId, mode)
      .then(() => flashStatus(`Gece Görüş Modu: ${mode === 'AUTO' ? 'Otomatik' : mode === 'ON' ? 'Gündüz (Renkli)' : 'Gece (IR S/B)'}`))
      .catch(err => flashStatus('IR ayar hatası: ' + err.message));
  };

  const handleToggleBacklight = () => {
    const nextState = !backlight;
    setBacklight(nextState);
    cameraService.setBacklight(cameraId, nextState)
      .then(() => flashStatus(`Kamera Işık Dengeleme: ${nextState ? 'AÇIK (WDR)' : 'KAPALI'}`))
      .catch(err => flashStatus('Hata: ' + err.message));
  };

  // Hardware Camera Siren Trigger
  const toggleSiren = () => {
    const nextState = !sirenActive;
    setSirenActive(nextState);
    cameraService.triggerSiren(cameraId, nextState)
      .then(() => {
        if (nextState) {
          flashStatus('🚨 KAMERA DONANIM HOPARLÖRÜ SİRENİ TETİKLENDİ!');
          setTimeout(() => setSirenActive(false), 3000);
        } else {
          flashStatus('Kamera sireni kapatıldı');
        }
      })
      .catch(err => {
        flashStatus('Siren hatası: ' + err.message);
        setSirenActive(false);
      });
  };

  const handlePreset = (token, name) => {
    cameraService.gotoPreset(cameraId, token)
      .then(() => flashStatus(`${name} açısına gidildi`))
      .catch(err => flashStatus('Preset hatası: ' + err.message));
  };

  const handleSavePreset = (name) => {
    cameraService.savePreset(cameraId, name)
      .then(res => {
        flashStatus(`${name} hafızaya kaydedildi (${res.token || 'OK'})`);
        loadPresets();
      })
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
              PTZ Motor & Kamera Donanım Kontrolü
            </h4>
            <p style={{ fontSize: '10px', color: '#64748b' }}>Tek tıkla adım · Basılı tutarak sürekli dönüş</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isMovingRef.current && (
            <span style={{ fontSize: '10px', fontWeight: 800, color: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.4)', padding: '2px 8px', borderRadius: '4px', animation: 'pulse-live 0.5s infinite' }}>
              MOTOR DÖNÜYOR
            </span>
          )}
          <span style={{ fontSize: '10px', fontFamily: 'monospace', fontWeight: 700, color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'rgba(16,185,129,0.1)' }}>
            ONVIF 2.42
          </span>
        </div>
      </div>

      {/* D-Pad Matrix & Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px', margin: '20px 0' }}>
        {/* 3x3 D-Pad */}
        <div className="dpad-container" style={{ position: 'relative' }}>
          <div />
          {/* UP */}
          <button
            title="Yukarı (Tilt Up) - Tıkla: Tek Adım, Basılı Tut: Sürekli Dönüş"
            onPointerDown={() => handleStartHold(0, 1, 'YUKARI')}
            onPointerUp={() => handleEndHold(0, 1, 'YUKARI')}
            className={`dpad-btn ${activeDir === 'YUKARI' ? 'active' : ''}`}
            style={{
              transition: 'all 0.15s ease',
              transform: activeDir === 'YUKARI' ? 'scale(1.08)' : 'scale(1)',
              boxShadow: activeDir === 'YUKARI' ? '0 0 16px rgba(56,189,248,0.6)' : 'none'
            }}
          >
            <ChevronUp size={28} />
          </button>
          <div />

          {/* LEFT */}
          <button
            title="Sola (Pan Left) - Tıkla: Tek Adım, Basılı Tut: Sürekli Dönüş"
            onPointerDown={() => handleStartHold(-1, 0, 'SOL')}
            onPointerUp={() => handleEndHold(-1, 0, 'SOL')}
            className={`dpad-btn ${activeDir === 'SOL' ? 'active' : ''}`}
            style={{
              transition: 'all 0.15s ease',
              transform: activeDir === 'SOL' ? 'scale(1.08)' : 'scale(1)',
              boxShadow: activeDir === 'SOL' ? '0 0 16px rgba(56,189,248,0.6)' : 'none'
            }}
          >
            <ChevronLeft size={28} />
          </button>

          {/* STOP */}
          <button
            title="Motoru Acil Durdur"
            onClick={stopMove}
            className="dpad-btn dpad-stop"
          >
            <Square size={16} />
          </button>

          {/* RIGHT */}
          <button
            title="Sağa (Pan Right) - Tıkla: Tek Adım, Basılı Tut: Sürekli Dönüş"
            onPointerDown={() => handleStartHold(1, 0, 'SAĞ')}
            onPointerUp={() => handleEndHold(1, 0, 'SAĞ')}
            className={`dpad-btn ${activeDir === 'SAĞ' ? 'active' : ''}`}
            style={{
              transition: 'all 0.15s ease',
              transform: activeDir === 'SAĞ' ? 'scale(1.08)' : 'scale(1)',
              boxShadow: activeDir === 'SAĞ' ? '0 0 16px rgba(56,189,248,0.6)' : 'none'
            }}
          >
            <ChevronRight size={28} />
          </button>

          <div />
          {/* DOWN */}
          <button
            title="Aşağı (Tilt Down) - Tıkla: Tek Adım, Basılı Tut: Sürekli Dönüş"
            onPointerDown={() => handleStartHold(0, -1, 'AŞAĞI')}
            onPointerUp={() => handleEndHold(0, -1, 'AŞAĞI')}
            className={`dpad-btn ${activeDir === 'AŞAĞI' ? 'active' : ''}`}
            style={{
              transition: 'all 0.15s ease',
              transform: activeDir === 'AŞAĞI' ? 'scale(1.08)' : 'scale(1)',
              boxShadow: activeDir === 'AŞAĞI' ? '0 0 16px rgba(56,189,248,0.6)' : 'none'
            }}
          >
            <ChevronDown size={28} />
          </button>
          <div />
        </div>

        {/* Side Actions (Zoom & Merkeze Dön) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* Zoom In / Out */}
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={() => handleZoom(0.35, 'Yakınlaştır (+%35)')}
              className="btn btn-secondary"
              title="Kamera Yakınlaştır (Zoom In)"
              style={{ flex: 1, padding: '9px 12px', fontSize: '11px', fontWeight: 700 }}
            >
              <ZoomIn size={15} color="#38bdf8" />
              <span>Yakınlaş (+)</span>
            </button>
            <button
              onClick={() => handleZoom(-0.35, 'Uzaklaştır (-%35)')}
              className="btn btn-secondary"
              title="Kamera Uzaklaştır (Zoom Out)"
              style={{ flex: 1, padding: '9px 12px', fontSize: '11px', fontWeight: 700 }}
            >
              <ZoomOut size={15} color="#38bdf8" />
              <span>Uzaklaş (-)</span>
            </button>
          </div>

          <button
            onClick={handleHome}
            className="btn btn-secondary"
            title="Kamerayı fabrika merkez açısına döndürür"
            style={{ width: '180px', justifyContent: 'flex-start', padding: '9px 12px' }}
          >
            <Home size={15} color="#38bdf8" />
            <span style={{ fontSize: '11px', fontWeight: 600 }}>Merkez Açıya Dön</span>
          </button>

          <button
            onClick={handleSetHome}
            className="btn btn-secondary"
            title="Mevcut açıyı yeni merkez olarak belirler"
            style={{ width: '180px', justifyContent: 'flex-start', fontSize: '11px', color: '#94a3b8', padding: '8px 12px' }}
          >
            <RotateCcw size={13} />
            <span>Mevcut Açıyı Merkez Yap</span>
          </button>
        </div>
      </div>

      {/* Discrete 1-Click Directional Step Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '6px',
        backgroundColor: '#090e1a',
        padding: '8px',
        borderRadius: '10px',
        border: '1px solid rgba(255,255,255,0.06)',
        marginBottom: '16px'
      }}>
        <button
          onClick={() => handleStep(-1, 0, 'SOL')}
          className="btn btn-secondary"
          style={{ fontSize: '11px', padding: '6px', justifyContent: 'center' }}
        >
          <ChevronLeft size={14} color="#38bdf8" />
          <span>Sola Adım</span>
        </button>
        <button
          onClick={() => handleStep(1, 0, 'SAĞ')}
          className="btn btn-secondary"
          style={{ fontSize: '11px', padding: '6px', justifyContent: 'center' }}
        >
          <span>Sağa Adım</span>
          <ChevronRight size={14} color="#38bdf8" />
        </button>
        <button
          onClick={() => handleStep(0, 1, 'YUKARI')}
          className="btn btn-secondary"
          style={{ fontSize: '11px', padding: '6px', justifyContent: 'center' }}
        >
          <ChevronUp size={14} color="#38bdf8" />
          <span>Yukarı</span>
        </button>
        <button
          onClick={() => handleStep(0, -1, 'AŞAĞI')}
          className="btn btn-secondary"
          style={{ fontSize: '11px', padding: '6px', justifyContent: 'center' }}
        >
          <ChevronDown size={14} color="#38bdf8" />
          <span>Aşağı</span>
        </button>
      </div>

      {/* Camera Hardware Siren & Spotlight Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '10px',
        backgroundColor: '#090e1a',
        padding: '12px',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.08)',
        marginBottom: '16px'
      }}>
        {/* Hardware Siren Button */}
        <button
          onClick={toggleSiren}
          className="btn"
          title="Kamera üzerindeki dahili donanım hoparlöründen yüksek sesli alarm sireni çalar"
          style={{
            backgroundColor: sirenActive ? '#ef4444' : '#1e293b',
            color: sirenActive ? '#ffffff' : '#f87171',
            border: sirenActive ? '2px solid #ffffff' : '1px solid rgba(239,68,68,0.4)',
            animation: sirenActive ? 'pulse-live 0.6s infinite' : 'none',
            fontSize: '12px',
            fontWeight: 800,
            justifyContent: 'center',
            padding: '10px 14px'
          }}
        >
          {sirenActive ? <BellOff size={17} /> : <Bell size={17} />}
          <span>{sirenActive ? 'SİRENİ SUSTUR' : 'KAMERA SİRENİ BAS'}</span>
        </button>

        {/* Spotlight / Backlight Compensation */}
        <button
          onClick={handleToggleBacklight}
          className="btn"
          title="Kamera ışık sensörü / arka aydınlatma telafisi"
          style={{
            backgroundColor: backlight ? '#eab308' : '#1e293b',
            color: backlight ? '#000000' : '#fef08a',
            border: '1px solid rgba(234,179,8,0.3)',
            fontSize: '11px',
            fontWeight: 700,
            justifyContent: 'center',
            padding: '10px 14px'
          }}
        >
          <Lightbulb size={16} />
          <span>{backlight ? 'Işık / WDR Açık' : 'Spot Işık / WDR Aç'}</span>
        </button>
      </div>

      {/* Speed & Step Size Slider */}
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
            %{Math.round(speed * 100)} ({speed >= 0.8 ? 'Hızlı' : speed >= 0.4 ? 'Dengeli' : 'Hassas'})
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

      {/* Night Vision / IR Cut Controls */}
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
              padding: '7px 0',
              fontSize: '11px',
              fontWeight: irMode === 'AUTO' ? 700 : 500
            }}
          >
            Otomatik Sensör
          </button>
          <button
            onClick={() => handleSetIr('ON')}
            className="btn"
            style={{
              backgroundColor: irMode === 'ON' ? '#0284c7' : 'transparent',
              color: irMode === 'ON' ? '#fff' : '#94a3b8',
              padding: '7px 0',
              fontSize: '11px',
              fontWeight: irMode === 'ON' ? 700 : 500
            }}
          >
            <Sun size={13} />
            Gündüz (Renkli)
          </button>
          <button
            onClick={() => handleSetIr('OFF')}
            className="btn"
            style={{
              backgroundColor: irMode === 'OFF' ? '#0284c7' : 'transparent',
              color: irMode === 'OFF' ? '#fff' : '#94a3b8',
              padding: '7px 0',
              fontSize: '11px',
              fontWeight: irMode === 'OFF' ? 700 : 500
            }}
          >
            <Moon size={13} />
            Gece (IR S/B)
          </button>
        </div>
      </div>

      {/* Preset Positions */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Hafızadaki Noktalar (Presets)
          </span>
          <span style={{ fontSize: '10px', color: '#64748b' }}>
            {savedPresets.length} kayıtlı nokta
          </span>
        </div>

        {/* Dynamic Saved Presets from Camera */}
        {savedPresets.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
            {savedPresets.slice(0, 4).map((p, idx) => (
              <button
                key={p.token}
                onClick={() => handlePreset(p.token, p.name || `Nokta ${idx + 1}`)}
                className="btn btn-secondary"
                style={{ fontSize: '11px', padding: '6px 10px', flex: '1 1 calc(50% - 6px)', justifyContent: 'center' }}
              >
                <Navigation size={12} color="#38bdf8" />
                <span>{p.name || `Nokta ${idx + 1}`}</span>
              </button>
            ))}
          </div>
        )}

        {/* Quick Save Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button
            onClick={() => handleSavePreset('Nokta_1')}
            className="btn btn-secondary"
            title="Mevcut kamera açısını Nokta 1 olarak belleğe kaydeder"
            style={{ padding: '8px 10px', fontSize: '11px', justifyContent: 'center' }}
          >
            <Bookmark size={14} color="#38bdf8" />
            <span>Mevcut Açıyı N1 Kaydet</span>
          </button>
          <button
            onClick={() => handleSavePreset('Nokta_2')}
            className="btn btn-secondary"
            title="Mevcut kamera açısını Nokta 2 olarak belleğe kaydeder"
            style={{ padding: '8px 10px', fontSize: '11px', justifyContent: 'center' }}
          >
            <Bookmark size={14} color="#38bdf8" />
            <span>Mevcut Açıyı N2 Kaydet</span>
          </button>
        </div>
      </div>

      {/* Action Notification Status */}
      {actionStatus && (
        <div style={{
          marginTop: '14px',
          padding: '10px 14px',
          backgroundColor: '#0284c7',
          color: '#ffffff',
          borderRadius: '8px',
          fontSize: '11px',
          fontWeight: 700,
          textAlign: 'center',
          boxShadow: '0 4px 14px rgba(2,132,199,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}>
          <Check size={14} />
          <span>{actionStatus}</span>
        </div>
      )}
    </div>
  );
}
