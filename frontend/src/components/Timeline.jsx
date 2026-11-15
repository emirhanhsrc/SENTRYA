import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, List, ListItem, ListItemText, ListItemIcon, Button } from '@mui/material';
import { Film, Play, HardDrive } from 'lucide-react';
import { recordingService } from '../services/api';

export default function Timeline({ cameraId = 'okam-3038-default' }) {
  const [recordings, setRecordings] = useState([]);

  useEffect(() => {
    recordingService.getRecordings(cameraId)
      .then(data => setRecordings(data))
      .catch(err => console.error(err));
  }, [cameraId]);

  return (
    <Paper sx={{ p: 2, backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#e2e8f0' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <HardDrive size={16} color="#38bdf8" />
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            YEREL KAYITLAR (fMP4)
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: '#94a3b8' }}>
          Kesintisiz Bölütler
        </Typography>
      </Box>

      {/* Visual Timeline Bar */}
      <Box sx={{
        height: '24px',
        backgroundColor: '#020617',
        borderRadius: '4px',
        position: 'relative',
        border: '1px solid #1e293b',
        display: 'flex',
        alignItems: 'center',
        px: 1,
        mb: 1.5
      }}>
        <Box sx={{
          position: 'absolute',
          left: '15%',
          width: '35%',
          height: '14px',
          backgroundColor: '#0284c7',
          borderRadius: '2px'
        }} />
        <Typography variant="caption" sx={{ color: '#64748b', fontSize: '9px', zIndex: 1, fontFamily: 'monospace' }}>
          00:00 · · · · 06:00 · · · · 12:00 · · · · 18:00 · · · · 23:59
        </Typography>
      </Box>

      <List dense sx={{ maxHeight: '130px', overflowY: 'auto' }}>
        {recordings.length === 0 ? (
          <Typography variant="caption" sx={{ color: '#64748b', display: 'block', py: 0.5 }}>
            Kayıtlar sunucuda anahtar kareye (IDR) hizalı fMP4 olarak saklanmaktadır.
          </Typography>
        ) : (
          recordings.map((rec) => (
            <ListItem
              key={rec.id}
              sx={{ backgroundColor: '#1e293b', borderRadius: '4px', mb: 0.8 }}
            >
              <ListItemIcon sx={{ minWidth: 28 }}>
                <Film size={14} color="#38bdf8" />
              </ListItemIcon>
              <ListItemText
                primary={rec.filePath}
                secondary={`${rec.durationSeconds}s · ${(rec.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB`}
                primaryTypographyProps={{ fontSize: '11px', fontFamily: 'monospace' }}
                secondaryTypographyProps={{ fontSize: '9px', color: '#94a3b8' }}
              />
              <Button size="small" startIcon={<Play size={12} />} sx={{ color: '#38bdf8', fontSize: '10px' }}>
                İzle
              </Button>
            </ListItem>
          ))
        )}
      </List>
    </Paper>
  );
}
