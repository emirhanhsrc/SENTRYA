import React, { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import LivePlayer from '../components/LivePlayer';
import PtzController from '../components/PtzController';
import VoiceAssistant from '../components/VoiceAssistant';
import Timeline from '../components/Timeline';
import { cameraService } from '../services/api';

export default function LiveView() {
  const [camera, setCamera] = useState({
    id: 'okam-3038-default',
    name: 'Salon Kamerası (OKAM 3038)',
    host: '192.168.1.113',
    rtspPort: 10554,
    onvifPort: 10080
  });

  useEffect(() => {
    cameraService.getCameras()
      .then(cams => { if (cams && cams.length > 0) setCamera(cams[0]); })
      .catch(err => console.error(err));
  }, []);

  return (
    <Box sx={{ p: 2.5, maxWidth: '1700px', margin: '0 auto' }}>
      <Grid container spacing={2.5}>
        {/* Left Column: Live Player & Timeline */}
        <Grid item xs={12} lg={7.5}>
          <LivePlayer camera={camera} streamSrc="okam_main" />
          <Box sx={{ mt: 2 }}>
            <Timeline cameraId={camera.id} />
          </Box>
        </Grid>

        {/* Right Column: PTZ Motor & Gemini Live Voice Assistant */}
        <Grid item xs={12} lg={4.5}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <PtzController cameraId={camera.id} />
            <VoiceAssistant />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
