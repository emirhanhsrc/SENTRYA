import React, { useState } from 'react';
import { Box, Typography, IconButton, Button, Tooltip } from '@mui/material';
import { Radio, Camera as CameraIcon, ExternalLink } from 'lucide-react';

export default function LivePlayer({ camera, streamSrc = 'okam_main' }) {
  const [activeStream, setActiveStream] = useState(streamSrc);
  const [snapshotLoading, setSnapshotLoading] = useState(false);

  // Directly points to go2rtc web stream which has built-in WebRTC, MSE, Two-way Audio & Fullscreen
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
      {/* Top Header Controls Bar */}
      <Box sx={{
        position: 'absolute',
        top: 10,
        left: 10,
        right: 10,
        zIndex: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pointerEvents: 'none'
      }}>
        {/* Camera Info Badge */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.2,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          backdropFilter: 'blur(8px)',
          px: 1.5,
          py: 0.6,
          borderRadius: '8px',
          border: '1px solid rgba(255,255,255,0.1)',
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
            {activeStream === 'okam_main' ? '3MP (2304x1296)' : '360p (SD)'}
          </Typography>
        </Box>

        {/* Quality Switcher & Action Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pointerEvents: 'auto' }}>
          {/* Quality Switcher */}
          <Box sx={{
            display: 'flex',
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            backdropFilter: 'blur(8px)',
            borderRadius: '6px',
            p: '2px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <Button
              size="small"
              onClick={() => setActiveStream('okam_main')}
              sx={{
                px: 1.2,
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
                px: 1.2,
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
          <Tooltip title="Anlık 3MP Fotoğraf Çek">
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
              {snapshotLoading ? 'Alınıyor...' : 'Fotoğraf'}
            </Button>
          </Tooltip>

          {/* Direct Stream Link */}
          <Tooltip title="Doğrudan Akışı Yeni Sekmede Aç">
            <IconButton
              component="a"
              href={streamUrl}
              target="_blank"
              rel="noreferrer"
              size="small"
              sx={{
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                color: '#94a3b8',
                border: '1px solid rgba(255,255,255,0.1)',
                '&:hover': { color: '#fff', backgroundColor: '#1e293b' }
              }}
            >
              <ExternalLink size={15} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Video Stream Frame (Native go2rtc with WebRTC, MSE & Two-way audio backchannel) */}
      <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
        <iframe
          key={activeStream}
          src={streamUrl}
          title="SENTRYA Camera Feed"
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block'
          }}
          allow="microphone; camera; autoplay; fullscreen"
        />
      </Box>
    </Box>
  );
}
