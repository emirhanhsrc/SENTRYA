import React, { useState, useEffect } from 'react';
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
  Save, 
  Compass, 
  Gauge, 
  Sparkles 
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Slider } from './ui/slider';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { cameraService } from '../services/api';

export default function PtzController({ cameraId = 'okam-3038-default' }) {
  const [speed, setSpeed] = useState([0.5]);
  const [activeDir, setActiveDir] = useState(null);
  const [irMode, setIrMode] = useState('AUTO');
  const [actionStatus, setActionStatus] = useState('');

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

  const startMove = (pan, tilt, dir) => {
    setActiveDir(dir);
    cameraService.movePtz(cameraId, pan * speed[0], tilt * speed[0])
      .catch(err => console.error(err));
  };

  const stopMove = () => {
    setActiveDir(null);
    cameraService.stopPtz(cameraId)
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
    <TooltipProvider>
      <Card className="border-slate-800 bg-slate-900/95 backdrop-blur-md shadow-xl flex flex-col gap-4 p-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Compass size={18} className="text-sky-400" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
                PTZ Motor Kontrolü
              </h4>
              <p className="text-[10px] text-slate-400">355° Yatay · 90° Dikey Hassas Motor</p>
            </div>
          </div>
          <Badge variant="outline" className="font-mono text-[10px] border-emerald-500/30 text-emerald-400">
            ONVIF 2.42
          </Badge>
        </div>

        {/* D-Pad Matrix & Quick Center Buttons */}
        <div className="flex items-center justify-center gap-6 py-1">
          {/* 3x3 D-Pad */}
          <div className="grid grid-cols-3 grid-rows-3 gap-2 p-2 bg-slate-950/60 rounded-xl border border-slate-800">
            <div />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="dpad"
                  variant="dpad"
                  onMouseDown={() => startMove(0, 1, 'UP')}
                  onMouseUp={stopMove}
                  onMouseLeave={stopMove}
                  onTouchStart={() => startMove(0, 1, 'UP')}
                  onTouchEnd={stopMove}
                  className={activeDir === 'UP' ? 'bg-sky-600 text-white' : ''}
                >
                  <ChevronUp size={24} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Yukarı Çevir (Tilt Up)</TooltipContent>
            </Tooltip>
            <div />

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="dpad"
                  variant="dpad"
                  onMouseDown={() => startMove(-1, 0, 'LEFT')}
                  onMouseUp={stopMove}
                  onMouseLeave={stopMove}
                  onTouchStart={() => startMove(-1, 0, 'LEFT')}
                  onTouchEnd={stopMove}
                  className={activeDir === 'LEFT' ? 'bg-sky-600 text-white' : ''}
                >
                  <ChevronLeft size={24} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Sola Çevir (Pan Left)</TooltipContent>
            </Tooltip>

            {/* Emergency STOP button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="dpad"
                  variant="destructive"
                  onClick={stopMove}
                  className="bg-red-600 hover:bg-red-700 shadow-md"
                >
                  <Square size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Motoru Hemen Durdur</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="dpad"
                  variant="dpad"
                  onMouseDown={() => startMove(1, 0, 'RIGHT')}
                  onMouseUp={stopMove}
                  onMouseLeave={stopMove}
                  onTouchStart={() => startMove(1, 0, 'RIGHT')}
                  onTouchEnd={stopMove}
                  className={activeDir === 'RIGHT' ? 'bg-sky-600 text-white' : ''}
                >
                  <ChevronRight size={24} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Sağa Çevir (Pan Right)</TooltipContent>
            </Tooltip>

            <div />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="dpad"
                  variant="dpad"
                  onMouseDown={() => startMove(0, -1, 'DOWN')}
                  onMouseUp={stopMove}
                  onMouseLeave={stopMove}
                  onTouchStart={() => startMove(0, -1, 'DOWN')}
                  onTouchEnd={stopMove}
                  className={activeDir === 'DOWN' ? 'bg-sky-600 text-white' : ''}
                >
                  <ChevronDown size={24} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Aşağı Çevir (Tilt Down)</TooltipContent>
            </Tooltip>
            <div />
          </div>

          {/* Quick Actions */}
          <div className="flex flex-col gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleHome}
              className="gap-2 text-xs border-slate-700 bg-slate-800/80 hover:bg-slate-700 hover:text-white"
            >
              <Home size={14} className="text-sky-400" />
              Merkeze Dön
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleSetHome}
              className="gap-2 text-[11px] text-slate-400 hover:text-slate-200"
            >
              <Save size={13} />
              Merkez Olarak Kaydet
            </Button>
          </div>
        </div>

        {/* Speed Slider */}
        <div className="space-y-1.5 px-1 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-400 font-medium">
              <Gauge size={13} className="text-sky-400" />
              Dönüş Hızı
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

        {/* Night Vision / IR Cut Filter Switcher */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Gece Görüşü / IR Cut Modu
          </span>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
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
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Kayıtlı Konumlar (Presets)
            </span>
          </div>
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
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleSavePreset('Nokta_1')}
                  className="h-7 w-7 p-0 border-slate-800 bg-slate-950 text-sky-400 hover:bg-slate-800"
                >
                  <Bookmark size={13} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Mevcut açıyı Nokta 1 olarak kaydet</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Status Toast */}
        {actionStatus && (
          <div className="px-3 py-1.5 rounded-md bg-sky-600/90 text-white text-xs font-semibold text-center animate-in fade-in-50">
            {actionStatus}
          </div>
        )}
      </Card>
    </TooltipProvider>
  );
}
