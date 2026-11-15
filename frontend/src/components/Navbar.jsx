import React from 'react';
import { Box, Typography, Button, Chip } from '@mui/material';
import { Camera, Video, Sparkles, Film, Shield, Wifi } from 'lucide-react';

export default function Navbar({ currentTab, setCurrentTab }) {
  const tabs = [
    { id: 'live', label: 'Canlı Konsol', icon: <Video size={16} /> },
    { id: 'ai', label: 'Gemini Asistan', icon: <Sparkles size={16} /> },
    { id: 'recordings', label: 'Kayıtlar', icon: <Film size={16} /> },
  ];

  return (
    <Box sx={{
      height: '56px',
      backgroundColor: '#070a12',
      borderBottom: '1px solid #1e293b',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      px: 3
    }}>
      {/* Brand */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{
          width: 32,
          height: 32,
          borderRadius: '6px',
          backgroundColor: '#0284c7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 10px rgba(2,132,199,0.5)'
        }}>
          <Camera size={18} color="#fff" />
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1, letterSpacing: '-0.02em', color: '#f8fafc' }}>
            SENTRYA
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748b', fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            AI Multimodal Camera
          </Typography>
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ display: 'flex', gap: 1 }}>
        {tabs.map(tab => (
          <Button
            key={tab.id}
            onClick={() => setCurrentTab(tab.id)}
            startIcon={tab.icon}
            sx={{
              color: currentTab === tab.id ? '#38bdf8' : '#94a3b8',
              backgroundColor: currentTab === tab.id ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
              border: currentTab === tab.id ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid transparent',
              textTransform: 'none',
              fontSize: '12px',
              fontWeight: 500,
              px: 1.8,
              borderRadius: '6px'
            }}
          >
            {tab.label}
          </Button>
        ))}
      </Box>

      {/* Status Badges */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Chip
          icon={<Wifi size={12} color="#10b981" />}
          label="go2rtc · 192.168.1.113"
          size="small"
          sx={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#cbd5e1', fontSize: '11px', fontFamily: 'monospace' }}
        />
        <Chip
          icon={<Shield size={12} color="#38bdf8" />}
          label="PRIVATE HOST"
          size="small"
          sx={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#38bdf8', fontSize: '10px', fontWeight: 700 }}
        />
      </Box>
    </Box>
  );
}
