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
    <main className="max-w-[1720px] mx-auto p-4 md:p-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Live Player (8 cols) */}
        <section className="lg:col-span-8 flex flex-col gap-4">
          <LivePlayer camera={camera} streamSrc="okam_main" />
        </section>

        {/* Right Column: Controls & AI Assistant (4 cols) */}
        <section className="lg:col-span-4 flex flex-col gap-5">
          <PtzController cameraId={camera.id} />
          <VoiceAssistant />
        </section>
      </div>
    </main>
  );
}
