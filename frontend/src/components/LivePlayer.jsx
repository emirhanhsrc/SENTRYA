import React, { useRef, useState, useEffect } from 'react';
import { Box, Typography, IconButton, Chip } from '@mui/material';
import { Maximize2, Volume2, VolumeX, Radio, Activity, Mic, MicOff } from 'lucide-react';

export default function LivePlayer({ camera, streamSrc = 'okam_main' }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const pcRef = useRef(null);
  const [latency, setLatency] = useState(140);

  useEffect(() => {
    // Negotiate WebRTC with go2rtc
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });
    pcRef.current = pc;

    pc.addTransceiver('video', { direction: 'recvonly' });
    pc.addTransceiver('audio', { direction: 'sendrecv' });

    pc.ontrack = (event) => {
      if (videoRef.current && event.streams[0]) {
        videoRef.current.srcObject = event.streams[0];
      }
    };

    pc.createOffer().then(offer => {
      pc.setLocalDescription(offer);
      return fetch(`http://localhost:1984/api/webrtc?src=${streamSrc}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: offer.sdp
      });
    })
    .then(res => res.text())
    .then(answer => {
      if (answer && answer.includes('v=0')) {
        pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp: answer }));
      }
    })
    .catch(err => {
      console.warn('go2rtc WebRTC connection error (fallback mode):', err);
    });

    return () => {
      if (pcRef.current) pcRef.current.close();
    };
  }, [streamSrc]);

  const toggleMic = async () => {
    if (!micActive) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getAudioTracks().forEach(track => {
          pcRef.current?.addTrack(track, stream);
        });
        setMicActive(true);
      } catch (err) {
        console.error('Microphone access denied:', err);
      }
    } else {
      setMicActive(false);
    }
  };

  return (
    <Box sx={{
      position: 'relative',
      width: '100%',
      aspectRatio: '16/9',
      backgroundColor: '#05070a',
      borderRadius: '8px',
      overflow: 'hidden',
      border: '1px solid #1e293b',
      boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />

      {/* Top Left Badge */}
      <Box sx={{
        position: 'absolute',
        top: 12,
        left: 12,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        backgroundColor: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(8px)',
        padding: '6px 12px',
        borderRadius: '6px',
        border: '1px solid rgba(255,255,255,0.08)'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
          <Radio size={14} color="#10b981" />
          <Typography variant="caption" sx={{ fontWeight: 600, color: '#10b981', letterSpacing: '0.05em' }}>
            LIVE
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: '#94a3b8' }}>|</Typography>
        <Typography variant="caption" sx={{ color: '#e2e8f0', fontWeight: 500 }}>
          {camera?.name || 'Living Room (OKAM 3038)'}
        </Typography>
        <Typography variant="caption" sx={{ color: '#94a3b8' }}>|</Typography>
        <Typography variant="caption" sx={{ color: '#38bdf8', fontFamily: 'monospace' }}>
          2304x1296 · 15 FPS
        </Typography>
      </Box>

      {/* Top Right Latency & WebRTC Badge */}
      <Box sx={{
        position: 'absolute',
        top: 12,
        right: 12,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(8px)',
        padding: '6px 10px',
        borderRadius: '6px',
        border: '1px solid rgba(255,255,255,0.08)'
      }}>
        <Activity size={14} color="#38bdf8" />
        <Typography variant="caption" sx={{ color: '#cbd5e1', fontFamily: 'monospace' }}>
          {latency}ms
        </Typography>
        <Chip
          label="go2rtc WebRTC"
          size="small"
          sx={{ height: '18px', fontSize: '10px', fontWeight: 700, backgroundColor: '#0284c7', color: '#fff' }}
        />
      </Box>

      {/* Bottom Control Bar */}
      <Box sx={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '10px 16px',
        background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton size="small" onClick={() => setMuted(!muted)} sx={{ color: '#e2e8f0' }}>
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </IconButton>
          <IconButton
            size="small"
            onClick={toggleMic}
            sx={{
              color: micActive ? '#ef4444' : '#94a3b8',
              backgroundColor: micActive ? 'rgba(239,68,68,0.2)' : 'transparent'
            }}
          >
            {micActive ? <Mic size={18} /> : <MicOff size={18} />}
          </IconButton>
          <Typography variant="caption" sx={{ color: '#94a3b8', fontFamily: 'monospace' }}>
            {micActive ? 'TWO-WAY TALK ACTIVE' : 'H.264 Main · G.711 PCMA'}
          </Typography>
        </Box>

        <IconButton
          size="small"
          onClick={() => {
            if (videoRef.current) videoRef.current.parentElement.requestFullscreen();
          }}
          sx={{ color: '#e2e8f0' }}
        >
          <Maximize2 size={18} />
        </IconButton>
      </Box>
    </Box>
  );
}
