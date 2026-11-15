import React, { useState, useEffect } from 'react';
import { Box, Typography, IconButton, Paper, Slider, Tooltip, Button, ButtonGroup, Divider } from '@mui/material';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Square, Home, Moon, Sun, Eye, Bookmark, Save } from 'lucide-react';
import { cameraService } from '../services/api';

export default function PtzController({ cameraId = 'okam-3038-default' }) {
  const [speed, setSpeed] = useState(0.5);
  const [activeDir, setActiveDir] = useState(null);
  const [irMode, setIrMode] = useState('AUTO');
  const [brightness, setBrightness] = useState(50);
  const [contrast, setContrast] = useState(50);
  const [actionStatus, setActionStatus] = useState('');

  useEffect(() => {
    cameraService.getImaging(cameraId)
      .then(data => {
        if (data.ircutfilter) setIrMode(data.ircutfilter);
        if (data.brightness !== undefined) setBrightness(data.brightness);
        if (data.contrast !== undefined) setContrast(data.contrast);
      })
      .catch(err => console.warn('Imaging load error:', err));
  }, [cameraId]);

  const flashStatus = (msg) => {
    setActionStatus(msg);
    setTimeout(() => setActionStatus(''), 2500);
  };

  const startMove = (pan, tilt, dir) => {
    setActiveDir(dir);
    cameraService.movePtz(cameraId, pan * speed, tilt * speed)
      .catch(err => console.error(err));
  };

  const stopMove = () => {
    setActiveDir(null);
    cameraService.stopPtz(cameraId)
      .catch(err => console.error(err));
  };

  const handleHome = () => {
    cameraService.gotoHome(cameraId)
      .then(() => flashStatus('Kamera merkeze yönlendirildi'))
      .catch(err => flashStatus('Merkezleme hatası: ' + err.message));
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
      .then(res => flashStatus(`${name} kaydedildi (${res.token})`))
      .catch(err => flashStatus('Kayıt hatası: ' + err.message));
  };

  return (
    <Paper sx={{
      p: 2.5,
      backgroundColor: '#0f172a',
      border: '1px solid #1e293b',
      borderRadius: '12px',
      color: '#e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      gap: 2
    }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, letterSpacing: '0.02em', color: '#f8fafc' }}>
            PTZ MOTOR & KAMERA KONTROLÜ
          </Typography>
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            355° Yatay · 90° Dikey Hassas Motor
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: '#10b981', fontFamily: 'monospace', fontWeight: 600 }}>
          ONVIF 2.42
        </Typography>
      </Box>

      {/* D-Pad Matrix & Controls */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, my: 1 }}>
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 46px)',
          gridTemplateRows: 'repeat(3, 46px)',
          gap: '8px',
          justifyContent: 'center'
        }}>
          <Box />
          <Tooltip title="Yukarı (Tilt Up)">
            <IconButton
              onMouseDown={() => startMove(0, 1, 'UP')}
              onMouseUp={stopMove}
              onMouseLeave={stopMove}
              onTouchStart={() => startMove(0, 1, 'UP')}
              onTouchEnd={stopMove}
              sx={{
                backgroundColor: activeDir === 'UP' ? '#0284c7' : '#1e293b',
                color: '#fff',
                '&:hover': { backgroundColor: '#0284c7' }
              }}
            >
              <ChevronUp size={24} />
            </IconButton>
          </Tooltip>
          <Box />

          <Tooltip title="Sola (Pan Left)">
            <IconButton
              onMouseDown={() => startMove(-1, 0, 'LEFT')}
              onMouseUp={stopMove}
              onMouseLeave={stopMove}
              onTouchStart={() => startMove(-1, 0, 'LEFT')}
              onTouchEnd={stopMove}
              sx={{
                backgroundColor: activeDir === 'LEFT' ? '#0284c7' : '#1e293b',
                color: '#fff',
                '&:hover': { backgroundColor: '#0284c7' }
              }}
            >
              <ChevronLeft size={24} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Hemen Durdur (Stop)">
            <IconButton
              onClick={stopMove}
              sx={{
                backgroundColor: '#dc2626',
                color: '#fff',
                '&:hover': { backgroundColor: '#b91c1c' }
              }}
            >
              <Square size={16} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Sağa (Pan Right)">
            <IconButton
              onMouseDown={() => startMove(1, 0, 'RIGHT')}
              onMouseUp={stopMove}
              onMouseLeave={stopMove}
              onTouchStart={() => startMove(1, 0, 'RIGHT')}
              onTouchEnd={stopMove}
              sx={{
                backgroundColor: activeDir === 'RIGHT' ? '#0284c7' : '#1e293b',
                color: '#fff',
                '&:hover': { backgroundColor: '#0284c7' }
              }}
            >
              <ChevronRight size={24} />
            </IconButton>
          </Tooltip>

          <Box />
          <Tooltip title="Aşağı (Tilt Down)">
            <IconButton
              onMouseDown={() => startMove(0, -1, 'DOWN')}
              onMouseUp={stopMove}
              onMouseLeave={stopMove}
              onTouchStart={() => startMove(0, -1, 'DOWN')}
              onTouchEnd={stopMove}
              sx={{
                backgroundColor: activeDir === 'DOWN' ? '#0284c7' : '#1e293b',
                color: '#fff',
                '&:hover': { backgroundColor: '#0284c7' }
              }}
            >
              <ChevronDown size={24} />
            </IconButton>
          </Tooltip>
          <Box />
        </Box>

        {/* Home & Quick Position Buttons */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Button
            variant="contained"
            size="small"
            onClick={handleHome}
            startIcon={<Home size={15} />}
            sx={{
              backgroundColor: '#1e293b',
              color: '#38bdf8',
              border: '1px solid rgba(56,189,248,0.3)',
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '12px',
              '&:hover': { backgroundColor: '#334155' }
            }}
          >
            Merkeze Dön
          </Button>

          <Button
            variant="outlined"
            size="small"
            onClick={handleSetHome}
            startIcon={<Save size={14} />}
            sx={{
              borderColor: '#334155',
              color: '#94a3b8',
              textTransform: 'none',
              fontSize: '11px',
              '&:hover': { borderColor: '#475569', color: '#cbd5e1' }
            }}
          >
            Merkez Olarak Kaydet
          </Button>
        </Box>
      </Box>

      {/* Speed Slider */}
      <Box sx={{ px: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '11px' }}>
            Dönüş Hızı
          </Typography>
          <Typography variant="caption" sx={{ color: '#38bdf8', fontFamily: 'monospace', fontWeight: 600 }}>
            %{Math.round(speed * 100)}
          </Typography>
        </Box>
        <Slider
          size="small"
          value={speed}
          min={0.1}
          max={1.0}
          step={0.1}
          onChange={(_, val) => setSpeed(val)}
          sx={{
            color: '#0284c7',
            '& .MuiSlider-thumb': { width: 14, height: 14 }
          }}
        />
      </Box>

      <Divider sx={{ borderColor: '#1e293b' }} />

      {/* Night Vision / IR Controls */}
      <Box>
        <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600, display: 'block', mb: 1 }}>
          GECE GÖRÜŞÜ & IR CUT FİLTRESİ
        </Typography>
        <ButtonGroup fullWidth size="small" variant="outlined">
          <Button
            onClick={() => handleSetIr('AUTO')}
            variant={irMode === 'AUTO' ? 'contained' : 'outlined'}
            sx={{
              fontSize: '11px',
              textTransform: 'none',
              backgroundColor: irMode === 'AUTO' ? '#0284c7' : 'transparent'
            }}
          >
            Otomatik (Akıllı)
          </Button>
          <Button
            onClick={() => handleSetIr('ON')}
            variant={irMode === 'ON' ? 'contained' : 'outlined'}
            startIcon={<Sun size={13} />}
            sx={{
              fontSize: '11px',
              textTransform: 'none',
              backgroundColor: irMode === 'ON' ? '#0284c7' : 'transparent'
            }}
          >
            Gündüz (Renkli)
          </Button>
          <Button
            onClick={() => handleSetIr('OFF')}
            variant={irMode === 'OFF' ? 'contained' : 'outlined'}
            startIcon={<Moon size={13} />}
            sx={{
              fontSize: '11px',
              textTransform: 'none',
              backgroundColor: irMode === 'OFF' ? '#0284c7' : 'transparent'
            }}
          >
            Gece (IR S/B)
          </Button>
        </ButtonGroup>
      </Box>

      {/* Preset Positions */}
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>
            HAFIZADAKİ NOKTALAR (PRESETS)
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => handlePreset('PRESET_0')}
            sx={{ flex: 1, borderColor: '#334155', color: '#cbd5e1', fontSize: '11px', textTransform: 'none' }}
          >
            Nokta 1 (Kapı)
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => handlePreset('PRESET_1')}
            sx={{ flex: 1, borderColor: '#334155', color: '#cbd5e1', fontSize: '11px', textTransform: 'none' }}
          >
            Nokta 2 (Pencere)
          </Button>
          <Tooltip title="Mevcut açıyı Nokta 1 olarak kaydet">
            <IconButton
              size="small"
              onClick={() => handleSavePreset('Nokta_1')}
              sx={{ backgroundColor: '#1e293b', color: '#38bdf8' }}
            >
              <Bookmark size={15} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Action Status Toast */}
      {actionStatus && (
        <Box sx={{
          p: 0.8,
          backgroundColor: '#0284c7',
          color: '#fff',
          borderRadius: '4px',
          textAlign: 'center',
          fontSize: '11px',
          fontWeight: 600
        }}>
          {actionStatus}
        </Box>
      )}
    </Paper>
  );
}
