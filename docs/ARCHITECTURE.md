# SENTRYA SYSTEM ARCHITECTURE

## 1. Design Overview
SENTRYA is engineered as an open-source-first, cloud-independent AI camera platform designed for remote Linux VPS hosts. The architecture prioritizes:
1. **Minimal Server Overhead**: Replacing monolithic NVR stacks with `go2rtc` (~30MB RAM footprint).
2. **True Low-Latency WebRTC**: Zero transcoding when browser clients match camera H.264 profiles.
3. **Advanced Multimodal Intelligence**: Leveraging Google Gemini Live for full-duplex conversational audio, vision scene analysis, and tool execution.
4. **Resilient Local Control**: Core camera viewing, PTZ motor commands, and fMP4 recordings continue operating even if internet or cloud AI is interrupted.

## 2. Component Breakdown
- **`go2rtc` (Port 1984, 8554, 8555)**: Ingests RTSP streams over TCP, demuxes H.264 and G.711 PCMA audio, handles WebRTC ICE/DTLS handshakes, and provides two-way audio backchannel.
- **`backend` (Port 8080)**: Spring Boot 3 / Java 21 microservice managing camera registration, database records, and native ONVIF 2.42 SOAP commands (`ContinuousMove`, `Stop`, `GetStatus`).
- **`ai-service` (Port 8090)**: FastAPI gateway connecting to Google Gemini Live API, streaming live camera snapshots and speech audio, and executing tool calls against the backend.
- **`frontend` (Port 3000)**: React 18 / Vite single-page application with responsive WebRTC player, PTZ joystick, and interactive Gemini voice assistant.
- **`postgres` (Port 5432)**: Persistent storage for camera configurations, credentials, and recording metadata.
