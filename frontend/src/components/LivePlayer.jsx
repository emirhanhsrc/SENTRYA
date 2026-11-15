import React, { useState } from 'react';
import { Radio, Camera, ExternalLink, Activity, Volume2, ShieldCheck, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Card } from './ui/card';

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
    <TooltipProvider>
      <Card className="relative w-full aspect-video overflow-hidden border-slate-800 bg-slate-950 shadow-2xl flex flex-col group">
        {/* Floating Top Header Bar */}
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
          {/* Stream Badges */}
          <div className="flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800/80 pointer-events-auto shadow-lg">
            <Badge variant="live" className="gap-1 px-2 py-0.5">
              <Radio size={12} className="animate-pulse" />
              CANLI
            </Badge>
            <span className="text-slate-600">|</span>
            <span className="text-xs font-semibold text-slate-200">
              {camera?.name || 'OKAM 3038 (Salon)'}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-[11px] font-mono text-sky-400">
              {activeStream === 'okam_main' ? '2304x1296 · 15 FPS' : '640x360 · 15 FPS'}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pointer-events-auto">
            {/* Stream Resolution Switcher */}
            <div className="flex items-center bg-slate-950/80 backdrop-blur-md p-1 rounded-lg border border-slate-800/80 shadow-lg">
              <Button
                size="sm"
                variant={activeStream === 'okam_main' ? 'cyber' : 'ghost'}
                onClick={() => setActiveStream('okam_main')}
                className="h-6 px-2 text-[11px] font-semibold"
              >
                HD 3MP
              </Button>
              <Button
                size="sm"
                variant={activeStream === 'okam_sub' ? 'cyber' : 'ghost'}
                onClick={() => setActiveStream('okam_sub')}
                className="h-6 px-2 text-[11px] font-semibold"
              >
                SD 360p
              </Button>
            </div>

            {/* Snapshot Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={takeSnapshot}
                  disabled={snapshotLoading}
                  className="h-8 gap-1.5 text-xs bg-slate-950/80 backdrop-blur-md border-sky-500/30 text-sky-400 hover:bg-slate-900 hover:text-sky-300 shadow-lg"
                >
                  <Camera size={14} />
                  {snapshotLoading ? 'Alınıyor...' : 'Fotoğraf'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Kameradan anlık 3MP net fotoğraf yakala</TooltipContent>
            </Tooltip>

            {/* Direct Open in Tab */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  asChild
                  className="h-8 w-8 p-0 bg-slate-950/80 backdrop-blur-md border-slate-800 text-slate-300 hover:text-white shadow-lg"
                >
                  <a href={streamUrl} target="_blank" rel="noreferrer">
                    <ExternalLink size={14} />
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Akışı yeni sekmede tam ekran aç</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Video Canvas / Embedded Stream */}
        <div className="w-full h-full relative bg-black">
          <iframe
            key={activeStream}
            src={streamUrl}
            title="SENTRYA Camera Feed"
            className="w-full h-full border-none block"
            allow="microphone; camera; autoplay; fullscreen"
          />
        </div>

        {/* Bottom Status Ticker */}
        <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
          <div className="bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-slate-800/80 text-[10px] font-mono text-slate-400">
            H.264 Main Profile · G.711 PCMA 8kHz · Çift Yönlü Telsiz Aktif
          </div>
          <div className="bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-slate-800/80 text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
            go2rtc WebRTC (~120ms)
          </div>
        </div>
      </Card>
    </TooltipProvider>
  );
}
