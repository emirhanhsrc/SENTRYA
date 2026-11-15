import React, { useState, useEffect } from 'react';
import LivePlayer from '../components/LivePlayer';
import PtzController from '../components/PtzController';
import VoiceAssistant from '../components/VoiceAssistant';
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
    <main className="main-content">
      <div className="dashboard-grid">
        {/* Left Column: Massive Live Player */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <LivePlayer camera={camera} streamSrc="okam_main" />
        </section>

        {/* Right Column: Controls & AI */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PtzController cameraId={camera.id} />
          <VoiceAssistant />
        </section>
      </div>
    </main>
  );
}
