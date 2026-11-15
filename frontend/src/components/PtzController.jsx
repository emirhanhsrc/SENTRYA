import React, { useState } from 'react';
import { Box, Typography, IconButton, Paper, Slider, Tooltip } from '@mui/material';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Square } from 'lucide-react';
import { cameraService } from '../services/api';

export default function PtzController({ cameraId = 'okam-3038-default' }) {
  const [speed, setSpeed] = useState(0.5);
  const [activeDir, setActiveDir] = useState(null);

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

  return (
    <Paper sx={{ p: 2, backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#e2e8f0' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          CAMERA MOTOR (PTZ)
        </Typography>
        <Typography variant="caption" sx={{ color: '#10b981', fontFamily: 'monospace' }}>
          ONVIF 2.42 ACTIVE
        </Typography>
      </Box>

      {/* D-Pad Matrix */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 44px)',
        gridTemplateRows: 'repeat(3, 44px)',
        gap: '6px',
        justifyContent: 'center',
        my: 1
      }}>
        <Box />
        <Tooltip title="Tilt Up">
          <IconButton
            onMouseDown={() => startMove(0, 1, 'UP')}
            onMouseUp={stopMove}
            onMouseLeave={stopMove}
            onTouchStart={() => startMove(0, 1, 'UP')}
            onTouchEnd={stopMove}
            sx={{ backgroundColor: activeDir === 'UP' ? '#0284c7' : '#1e293b', color: '#fff' }}
          >
            <ChevronUp size={22} />
          </IconButton>
        </Tooltip>
        <Box />

        <Tooltip title="Pan Left">
          <IconButton
            onMouseDown={() => startMove(-1, 0, 'LEFT')}
            onMouseUp={stopMove}
            onMouseLeave={stopMove}
            onTouchStart={() => startMove(-1, 0, 'LEFT')}
            onTouchEnd={stopMove}
            sx={{ backgroundColor: activeDir === 'LEFT' ? '#0284c7' : '#1e293b', color: '#fff' }}
          >
            <ChevronLeft size={22} />
          </IconButton>
        </Tooltip>

        <Tooltip title="Halt">
          <IconButton onClick={stopMove} sx={{ backgroundColor: '#ef4444', color: '#fff' }}>
            <Square size={16} fill="#fff" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Pan Right">
          <IconButton
            onMouseDown={() => startMove(1, 0, 'RIGHT')}
            onMouseUp={stopMove}
            onMouseLeave={stopMove}
            onTouchStart={() => startMove(1, 0, 'RIGHT')}
            onTouchEnd={stopMove}
            sx={{ backgroundColor: activeDir === 'RIGHT' ? '#0284c7' : '#1e293b', color: '#fff' }}
          >
            <ChevronRight size={22} />
          </IconButton>
        </Tooltip>

        <Box />
        <Tooltip title="Tilt Down">
          <IconButton
            onMouseDown={() => startMove(0, -1, 'DOWN')}
            onMouseUp={stopMove}
            onMouseLeave={stopMove}
            onTouchStart={() => startMove(0, -1, 'DOWN')}
            onTouchEnd={stopMove}
            sx={{ backgroundColor: activeDir === 'DOWN' ? '#0284c7' : '#1e293b', color: '#fff' }}
          >
            <ChevronDown size={22} />
          </IconButton>
        </Tooltip>
        <Box />
      </Box>

      {/* Speed Slider */}
      <Box sx={{ mt: 2, px: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>Pan/Tilt Speed</Typography>
          <Typography variant="caption" sx={{ color: '#38bdf8', fontFamily: 'monospace' }}>
            {Math.round(speed * 100)}%
          </Typography>
        </Box>
        <Slider
          value={speed}
          min={0.1}
          max={1.0}
          step={0.05}
          onChange={(e, val) => setSpeed(val)}
          size="small"
          sx={{ color: '#0284c7' }}
        />
      </Box>
    </Paper>
  );
}
