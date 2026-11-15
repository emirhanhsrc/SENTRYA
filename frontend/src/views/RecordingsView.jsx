import React, { useState, useEffect } from 'react';
import { Play, HardDrive, Film } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { recordingService } from '../services/api';

export default function RecordingsView() {
  const [recordings, setRecordings] = useState([]);

  useEffect(() => {
    recordingService.getRecordings()
      .then(data => setRecordings(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">
            Kayıt Arşivi (Fragmented MP4)
          </h2>
          <p className="text-xs text-slate-400">
            Elektrik kesintilerine karşı korumalı, bağımsız fMP4 kayıt bölütleri.
          </p>
        </div>
        <Badge variant="outline" className="gap-1.5 py-1 px-3 border-slate-800 bg-slate-900 text-slate-300">
          <HardDrive size={13} className="text-sky-400" />
          Sunucu Yerel Depolaması
        </Badge>
      </div>

      <Card className="border-slate-800 bg-slate-900/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="py-3 px-4 font-semibold">BÖLÜT DOSYASI</th>
                <th className="py-3 px-4 font-semibold">SÜRE</th>
                <th className="py-3 px-4 font-semibold">BOYUT</th>
                <th className="py-3 px-4 font-semibold">TARİH</th>
                <th className="py-3 px-4 font-semibold text-right">İŞLEM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recordings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 font-mono">
                    Henüz arşivlenmiş video bölütü bulunamadı.
                  </td>
                </tr>
              ) : (
                recordings.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-200">
                      {rec.filePath}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{rec.durationSeconds} sn</td>
                    <td className="py-3 px-4 font-mono text-slate-400">{rec.sizeBytes} B</td>
                    <td className="py-3 px-4 text-slate-400">{rec.createdAt}</td>
                    <td className="py-3 px-4 text-right">
                      <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-sky-400">
                        <Play size={12} />
                        İzle
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
