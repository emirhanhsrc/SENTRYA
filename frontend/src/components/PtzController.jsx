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
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Slider } from './ui/slider';
import { cameraService } from '../services/api';

export default function PtzController({ cameraId = 'okam-3038-default' }) {
  const [speed, setSpeed] = useState([0.5]);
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

  // Step Move: Triggered on single click/tap (moves exact relative angle)
  const handleStep = (pan, tilt, dirName) => {
    setActiveDir(dirName);
    const stepMultiplier = Math.max(0.15, speed[0] * 0.4);
    cameraService.relativePtz(cameraId, pan * stepMultiplier, tilt * stepMultiplier)
      .then(() => flashStatus(`${dirName} adım atıldı`))
      .catch(err => flashStatus('Hata: ' + err.message))
      .finally(() => {
        setTimeout(() => setActiveDir(null), 300);
      });
  };

  // Continuous Hold Handlers
  const handleMouseDown = (pan, tilt, dirName) => {
    isHoldingRef.current = false;
    holdTimerRef.current = setTimeout(() => {
      isHoldingRef.current = true;
      setActiveDir(dirName);
      cameraService.movePtz(cameraId, pan * speed[0], tilt * speed[0])
        .then(() => flashStatus(`${dirName} dönüyor...`))
        .catch(err => console.error(err));
    }, 350); // After 350ms of holding, switch to continuous rotation
  };

  const handleMouseUp = (pan, tilt, dirName) => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
    }
    if (isHoldingRef.current) {
      isHoldingRef.current = false;
      setActiveDir(null);
      cameraService.stopPtz(cameraId).catch(err => console.error(err));
    } else {
      // It was a click! Execute step move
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
    <Card className="border-slate-800 bg-slate-900/95 backdrop-blur-md shadow-xl flex flex-col gap-4 p-4 select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Compass size={18} className="text-sky-400" />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
              PTZ Motor Kontrolü
            </h4>
            <p className="text-[10px] text-slate-400">Tek Tık: Adım · Basılı Tut: Sürekli Dönüş</p>
          </div>
        </div>
        <Badge variant="outline" className="font-mono text-[10px] border-emerald-500/30 text-emerald-400">
          ONVIF ACTIVE
        </Badge>
      </div>

      {/* D-Pad Matrix & Controls */}
      <div className="flex items-center justify-center gap-6 py-2">
        {/* 3x3 D-Pad */}
        <div className="grid grid-cols-3 grid-rows-3 gap-2 p-2.5 bg-slate-950/80 rounded-2xl border border-slate-800 shadow-inner">
          <div />
          {/* TILT UP */}
          <button
            title="Yukarı (Tilt Up)"
            onMouseDown={() => handleMouseDown(0, 1, 'YUKARI')}
            onMouseUp={() => handleMouseUp(0, 1, 'YUKARI')}
            onMouseLeave={() => { if (isHoldingRef.current) stopMove(); }}
            onTouchStart={() => handleMouseDown(0, 1, 'YUKARI')}
            onTouchEnd={() => handleMouseUp(0, 1, 'YUKARI')}
            className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all ${
              activeDir === 'YUKARI' 
                ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/50 scale-95' 
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/60 active:scale-95'
            }`}
          >
            <ChevronUp size={24} />
          </button>
          <div />

          {/* PAN LEFT */}
          <button
            title="Sola (Pan Left)"
            onMouseDown={() => handleMouseDown(-1, 0, 'SOL')}
            onMouseUp={() => handleMouseUp(-1, 0, 'SOL')}
            onMouseLeave={() => { if (isHoldingRef.current) stopMove(); }}
            onTouchStart={() => handleMouseDown(-1, 0, 'SOL')}
            onTouchEnd={() => handleMouseUp(-1, 0, 'SOL')}
            className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all ${
              activeDir === 'SOL' 
                ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/50 scale-95' 
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/60 active:scale-95'
            }`}
          >
            <ChevronLeft size={24} />
          </button>

          {/* STOP BUTTON */}
          <button
            title="Motoru Durdur"
            onClick={stopMove}
            className="h-11 w-11 rounded-xl bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center shadow-md hover:shadow-red-600/30 transition-all active:scale-90"
          >
            <Square size={16} />
          </button>

          {/* PAN RIGHT */}
          <button
            title="Sağa (Pan Right)"
            onMouseDown={() => handleMouseDown(1, 0, 'SAĞ')}
            onMouseUp={() => handleMouseUp(1, 0, 'SAĞ')}
            onMouseLeave={() => { if (isHoldingRef.current) stopMove(); }}
            onTouchStart={() => handleMouseDown(1, 0, 'SAĞ')}
            onTouchEnd={() => handleMouseUp(1, 0, 'SAĞ')}
            className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all ${
              activeDir === 'SAĞ' 
                ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/50 scale-95' 
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/60 active:scale-95'
            }`}
          >
            <ChevronRight size={24} />
          </button>

          <div />
          {/* TILT DOWN */}
          <button
            title="Aşağı (Tilt Down)"
            onMouseDown={() => handleMouseDown(0, -1, 'AŞAĞI')}
            onMouseUp={() => handleMouseUp(0, -1, 'AŞAĞI')}
            onMouseLeave={() => { if (isHoldingRef.current) stopMove(); }}
            onTouchStart={() => handleMouseDown(0, -1, 'AŞAĞI')}
            onTouchEnd={() => handleMouseUp(0, -1, 'AŞAĞI')}
            className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all ${
              activeDir === 'AŞAĞI' 
                ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/50 scale-95' 
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/60 active:scale-95'
            }`}
          >
            <ChevronDown size={24} />
          </button>
          <div />
        </div>

        {/* Center & Home Actions */}
        <div className="flex flex-col gap-2.5">
          <Button
            size="sm"
            variant="outline"
            onClick={handleHome}
            className="gap-2 text-xs border-slate-700 bg-slate-800/90 hover:bg-sky-600 hover:text-white hover:border-sky-500 transition-all shadow-sm"
          >
            <Home size={14} className="text-sky-400" />
            Merkeze Dön
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={handleSetHome}
            className="gap-1.5 text-[11px] text-slate-400 hover:text-slate-200"
          >
            <RotateCcw size={12} />
            Açıyı Merkez Yap
          </Button>
        </div>
      </div>

      {/* Speed Slider */}
      <div className="space-y-1.5 px-1 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 text-slate-400 font-medium">
            <Gauge size={13} className="text-sky-400" />
            Motor Hızı & Adım Boyutu
          </span>
          <span className="font-mono text-sky-400 font-bold">
            %{Math.round(speed[0] * 100)}
          </span>
        </div>
        <Slider
          value={speed}
          min={0.1}
          max={1.0}
          step={0.1}
          onValueChange={setSpeed}
        />
      </div>

      {/* Night Vision / IR Cut Mode */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          Gece Görüşü / IR Cut Modu
        </span>
        <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <Button
            size="sm"
            variant={irMode === 'AUTO' ? 'cyber' : 'ghost'}
            onClick={() => handleSetIr('AUTO')}
            className="h-7 text-xs"
          >
            Otomatik
          </Button>
          <Button
            size="sm"
            variant={irMode === 'ON' ? 'cyber' : 'ghost'}
            onClick={() => handleSetIr('ON')}
            className="h-7 text-xs gap-1"
          >
            <Sun size={12} />
            Gündüz
          </Button>
          <Button
            size="sm"
            variant={irMode === 'OFF' ? 'cyber' : 'ghost'}
            onClick={() => handleSetIr('OFF')}
            className="h-7 text-xs gap-1"
          >
            <Moon size={12} />
            Gece IR
          </Button>
        </div>
      </div>

      {/* Presets */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          Kayıtlı Konumlar (Presets)
        </span>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handlePreset('PRESET_0')}
            className="flex-1 h-7 text-xs border-slate-800 bg-slate-950 text-slate-200 hover:bg-slate-800"
          >
            Nokta 1 (Kapı)
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handlePreset('PRESET_1')}
            className="flex-1 h-7 text-xs border-slate-800 bg-slate-950 text-slate-200 hover:bg-slate-800"
          >
            Nokta 2 (Pencere)
          </Button>
          <Button
            size="sm"
            variant="outline"
            title="Mevcut açıyı Nokta 1 olarak kaydet"
            onClick={() => handleSavePreset('Nokta_1')}
            className="h-7 w-7 p-0 border-slate-800 bg-slate-950 text-sky-400 hover:bg-slate-800"
          >
            <Bookmark size={13} />
          </Button>
        </div>
      </div>

      {/* Action Status Toast */}
      {actionStatus && (
        <div className="px-3 py-1.5 rounded-lg bg-sky-600/90 text-white text-xs font-semibold text-center animate-in fade-in-50 shadow-md">
          {actionStatus}
        </div>
      )}
    </Card>
  );
}
