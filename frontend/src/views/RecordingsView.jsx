import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Chip } from '@mui/material';
import { Play, HardDrive } from 'lucide-react';
import { recordingService } from '../services/api';

export default function RecordingsView() {
  const [recordings, setRecordings] = useState([]);

  useEffect(() => {
    recordingService.getRecordings()
      .then(data => setRecordings(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <Box sx={{ p: 3, maxWidth: '1400px', margin: '0 auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#f8fafc' }}>
            Kayıt Arşivi (Fragmented MP4)
          </Typography>
          <Typography variant="body2" sx={{ color: '#94a3b8' }}>
            Elektrik kesintilerine karşı korumalı, bağımsız fMP4 kayıt bölütleri.
          </Typography>
        </Box>
        <Chip
          icon={<HardDrive size={14} color="#38bdf8" />}
          label="Sunucu Yerel Depolaması"
          sx={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#cbd5e1' }}
        />
      </Box>

      <TableContainer component={Paper} sx={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}>
        <Table sx={{ minWidth: 600 }}>
          <TableHead sx={{ backgroundColor: '#020617' }}>
            <TableRow>
              <TableCell sx={{ color: '#94a3b8', fontWeight: 600 }}>BÖLÜT DOSYASI</TableCell>
              <TableCell sx={{ color: '#94a3b8', fontWeight: 600 }}>SÜRE</TableCell>
              <TableCell sx={{ color: '#94a3b8', fontWeight: 600 }}>BOYUT</TableCell>
              <TableCell sx={{ color: '#94a3b8', fontWeight: 600 }}>TARİH</TableCell>
              <TableCell align="right" sx={{ color: '#94a3b8', fontWeight: 600 }}>İŞLEM</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {recordings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: '#64748b' }}>
                  Kayıtlı video bölütü bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              recordings.map((r) => (
                <TableRow key={r.id}>
                  <TableCell sx={{ color: '#f8fafc', fontFamily: 'monospace', fontSize: '12px' }}>{r.filePath}</TableCell>
                  <TableCell sx={{ color: '#cbd5e1' }}>{r.durationSeconds}s</TableCell>
                  <TableCell sx={{ color: '#cbd5e1' }}>{(r.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB</TableCell>
                  <TableCell sx={{ color: '#94a3b8', fontSize: '12px' }}>{r.startTime}</TableCell>
                  <TableCell align="right">
                    <Button size="small" startIcon={<Play size={12} />} sx={{ color: '#38bdf8' }}>Oynat</Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
