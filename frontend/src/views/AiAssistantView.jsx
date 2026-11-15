import React from 'react';
import { Box, Typography } from '@mui/material';
import VoiceAssistant from '../components/VoiceAssistant';

export default function AiAssistantView() {
  return (
    <Box sx={{ p: 3, maxWidth: '900px', margin: '0 auto' }}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#f8fafc' }}>
          Gemini Multimodal Akıllı Asistan
        </Typography>
        <Typography variant="body2" sx={{ color: '#94a3b8' }}>
          Kamera görüntüsünü gerçek zamanlı analiz eder, sorularınızı Türkçe yanıtlar ve motor/akıllı ev komutlarını yerine getirir.
        </Typography>
      </Box>
      <VoiceAssistant />
    </Box>
  );
}
