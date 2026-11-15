import React from 'react';
import { Camera, Video, Sparkles, Film, Shield, Wifi } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export default function Navbar({ currentTab, setCurrentTab }) {
  const tabs = [
    { id: 'live', label: 'Canlı Konsol', icon: Video },
    { id: 'ai', label: 'Gemini Asistan', icon: Sparkles },
    { id: 'recordings', label: 'Kayıtlar', icon: Film },
  ];

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 flex items-center justify-between">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-sky-600 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white">
          <Camera size={18} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm tracking-tight text-slate-100">SENTRYA</span>
            <Badge variant="live" className="text-[10px] px-1.5 py-0 h-4">
              V2.0
            </Badge>
          </div>
          <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">
            AI Multimodal Security
          </p>
        </div>
      </div>

      {/* Tabs */}
      <nav className="flex items-center gap-1.5 bg-slate-900/60 p-1 rounded-lg border border-slate-800/80">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <Button
              key={tab.id}
              size="sm"
              variant={isActive ? "cyber" : "ghost"}
              onClick={() => setCurrentTab(tab.id)}
              className={`gap-1.5 text-xs font-semibold h-7 transition-all ${
                isActive ? "shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </Button>
          );
        })}
      </nav>

      {/* Camera Status */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-slate-300 font-mono text-[11px]">OKAM 3038 Online</span>
        </div>
      </div>
    </header>
  );
}
