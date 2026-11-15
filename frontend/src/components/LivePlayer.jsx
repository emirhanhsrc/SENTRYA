import React, { useRef, useState, useEffect } from 'react';
import { Box, Typography, IconButton, Chip, Button, Tooltip } from '@mui/material';
import { Maximize2, Volume2, VolumeX, Radio, Activity, Mic, MicOff, Camera as CameraIcon, RefreshCw, Layers } from 'lucide-react';

export default function LivePlayer({ camera, streamSrc = 'okam_main' }) {
  const videoRef = useRef(null);
  const pcRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const [activeStream, setActiveStream] = useState(streamSrc);
  const [playerMode, setPlayerMode] = useState('embedded'); // 'embedded' (go2rtc built-in) or 'direct' (WebRTC)
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [statusText, setStatusText] = useState('Bağlanıyor...');

  const streamUrl = `/go2rtc/stream.html?src=${activeStream}`;

  const takeSnapshot = async () => {
    setSnapshotLoading(true);
    try {
      const response = await fetch(`/go2rtc/api/frame.jpeg?src=${activeStream}&t=${Date.now()}`);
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
    <Box sx={{
      position: 'relative',
      width: '100%',
      aspectRatio: '16/9',
      backgroundColor: '#05070a',
      borderRadius: '12px',
      overflow: 'hidden',
      border: '1px solid #1e293b',
      boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Top Header Bar */}
      <Box sx={{
        position: 'absolute',
        top: 12,
        left: 12,
        right: 12,
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pointerEvents: 'none'
      }}>
        {/* Camera Info Badge */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          px: 1.5,
          py: 0.8,
          borderRadius: '8px',
          border: '1px solid rgba(255,255,255,0.08)',
          pointerEvents: 'auto'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <Radio size={14} color="#10b981" />
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#10b981', letterSpacing: '0.05em' }}>
              CANLI
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: '#475569' }}>|</Typography>
          <Typography variant="caption" sx={{ color: '#f8fafc', fontWeight: 600 }}>
            {camera?.name || 'OKAM 3038'}
          </Typography>
          <Typography variant="caption" sx={{ color: '#475569' }}>|</Typography>
          <Typography variant="caption" sx={{ color: '#38bdf8', fontFamily: 'monospace', fontWeight: 500 }}>
            {activeStream === 'okam_main' ? '3MP (2304x1296) · 15fps' : '360p (640x360) · 15fps'}
          </Typography>
        </Box>

        {/* Stream Quality & Snapshot Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pointerEvents: 'auto' }}>
          {/* Quality Switcher */}
          <Box sx={{
            display: 'flex',
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(8px)',
            borderRadius: '6px',
            p: '2px',
            border: '1px solid rgba(255,255,255,0.08)'
          }}>
            <Button
              size="small"
              onClick={() => setActiveStream('okam_main')}
              sx={{
                px: 1,
                py: 0.2,
                minWidth: 'auto',
                fontSize: '11px',
                fontWeight: 600,
                color: activeStream === 'okam_main' ? '#fff' : '#94a3b8',
                backgroundColor: activeStream === 'okam_main' ? '#0284c7' : 'transparent',
                '&:hover': { backgroundColor: activeStream === 'okam_main' ? '#0284c7' : 'rgba(255,255,255,0.05)' }
              }}
            >
              HD 3MP
            </Button>
            <Button
              size="small"
              onClick={() => setActiveStream('okam_sub')}
              sx={{
                px: 1,
                py: 0.2,
                minWidth: 'auto',
                fontSize: '11px',
                fontWeight: 600,
                color: activeStream === 'okam_sub' ? '#fff' : '#94a3b8',
                backgroundColor: activeStream === 'okam_sub' ? '#0284c7' : 'transparent',
                '&:hover': { backgroundColor: activeStream === 'okam_sub' ? '#0284c7' : 'rgba(255,255,255,0.05)' }
              }}
            >
              SD 360p
            </Button>
          </Box>

          {/* Snapshot Button */}
          <Tooltip title="Anlık Fotoğraf Çek (3MP Snapshot)">
            <Button
              size="small"
              variant="contained"
              onClick={takeSnapshot}
              disabled={snapshotLoading}
              startIcon={<CameraIcon size={14} />}
              sx={{
                backgroundColor: '#1e293b',
                color: '#38bdf8',
                fontSize: '11px',
                fontWeight: 600,
                textTransform: 'none',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(56,189,248,0.3)',
                '&:hover': { backgroundColor: '#334155' }
              }}
            >
              {snapshotLoading ? 'Alınıyor...' : 'Fotoğraf Çek'}
            </Button>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Video Area: go2rtc embedded stream iframe with auto WebRTC & backchannel audio */}
      <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
        <iframe
          src={streamUrl}
          title="go2rtc Live Stream"
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block'
          }}
          allow="microphone; camera; autoplay; fullscreen"
        />
      </Box>

      {/* Bottom Info Bar */}
      <Box sx={{
        position: 'absolute',
        bottom: 8,
        left: 12,
        right: 12,
        pointerEvents: 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Box sx={{
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          px: 1.2,
          py: 0.4,
          borderRadius: '4px',
          border: '1px solid rgba(255,255,255,0.06)'
        }}>
          <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '10px', fontFamily: 'monospace' }}>
            Kodek: H.264 Main · Ses: G.711 PCMA 8kHz · Çift Yönlü İnterkom: Aktif
          </Typography>
        </Box>

        <Box sx={{
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          px: 1.2,
          py: 0.4,
          borderRadius: '4px',
          border: '1px solid rgba(255,255,255,0.06)'
        }}>
          <Typography variant="caption" sx={{ color: '#10b981', fontSize: '10px', fontWeight: 600 }}>
            ● go2rtc WebRTC Ultra-Low-Latency (120ms)
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
