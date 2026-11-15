# SENTRYA: Private AI Camera & Multimodal Vision Platform

[![Architecture](https://img.shields.io/badge/Architecture-Open--Source%20First-blue)](./docs/ARCHITECTURE.md)
[![License](https://img.shields.io/badge/License-Apache%202.0-green)](./docs/LICENSES.md)
[![Camera](https://img.shields.io/badge/Camera-OKAM%203038%20%7C%20Xiaomi-orange)](./docs/CAMERA_CAPABILITIES.md)
[![AI](https://img.shields.io/badge/AI-Gemini%202.0%20Flash%20Multimodal-purple)](https://ai.google.dev/)

**SENTRYA** is a production-grade, privacy-first, cloud-independent AI camera management and streaming platform designed for remote Linux servers and cloud hosts. It unifies high-performance camera streaming via **go2rtc**, native ONVIF PTZ motor control, and advanced multimodal intelligence powered by **Google Gemini Live**.

---

## 🌟 Key Capabilities

- **Ultra-Low Latency WebRTC Streaming**: Powered by `go2rtc` for sub-second video delivery directly in any modern browser without plugins.
- **Two-Way Audio Talkback**: Hardware-level backchannel audio transmission to camera speakers via ONVIF/RTSP.
- **Multimodal Gemini Vision Assistant**: Ask questions in natural Turkish (*"Kapıda kim var?", "Odadaki nesneleri say"*) — Gemini analyzes live keyframes on demand and responds with spoken or text answers.
- **Hardware Tool Calling**: Gemini controls the camera motor (*"Kamerayı sağa çevir"*) and smart home devices through a secure, RBAC-validated tool gateway.
- **Zero Manufacturer Cloud Lock**: The physical camera operates entirely isolated from manufacturer servers on your local network or via a private tunnel.
- **Crash-Resilient fMP4 Recording**: Video segments are saved in keyframe-aligned fragmented MP4 format, ensuring zero corruption during power cuts.

---

## 🚀 Quick Start (Production Server)

### 1. Clone & Configure
```bash
git clone https://github.com/emirhanhsrc/SENTRYA.git
cd SENTRYA
```

Create a `.env` file with your Gemini API key:
```bash
echo "GEMINI_API_KEY=your_gemini_api_key_here" > .env
```

### 2. Launch with Docker Compose
```bash
docker compose up -d --build
```

### 3. Access Services
- **Web Console**: `http://<server-ip>:3000`
- **Backend API & Swagger**: `http://<server-ip>:8080/swagger-ui/index.html`
- **go2rtc Streaming Dashboard**: `http://<server-ip>:1984`
- **AI Gateway Health**: `http://<server-ip>:8090/health`

---

## 📐 System Architecture

```mermaid
flowchart LR
    CAM["IP Camera (OKAM 3038)"] -->|RTSP Interleaved| G2R["go2rtc (:1984 / :8554)"]
    G2R <-->|WebRTC Video / Mic| FE["React 18 Web Console (:3000)"]
    G2R -->|Sampled Frames| AI["AI Gateway (:8090)"]
    AI <-->|WebSocket Stream| GEMINI["Google Gemini 2.0 Flash"]
    GEMINI -->|Tool Call: Move Camera| BE["Spring Boot 3 Backend (:8080)"]
    BE -->|ONVIF SOAP PTZ| CAM
    BE --> DB[("PostgreSQL 16")]
```

---

## 📚 Technical Documentation

Explore the complete documentation in [`/docs`](./docs):
- [Architecture & Design Blueprint](./docs/ARCHITECTURE.md)
- [Open-Source Inventory](./docs/OPEN_SOURCE_INVENTORY.md)
- [Licenses & Legal Audit](./docs/LICENSES.md)
- [Camera Hardware Capabilities](./docs/CAMERA_CAPABILITIES.md)
- [API Contracts & Tool Definitions](./docs/API.md)
- [Security & Air-Gap Hardening](./docs/SECURITY.md)
- [Data Flow Diagrams](./docs/DATA_FLOWS.md)
- [Remote Deployment Guide](./docs/DEPLOYMENT.md)
