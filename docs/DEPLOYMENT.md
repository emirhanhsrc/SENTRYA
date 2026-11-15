# REMOTE VPS & CLOUD DEPLOYMENT GUIDE

## Prerequisites
- A remote Linux server (Ubuntu 22.04 / 24.04 LTS recommended, 2 vCPU, 4GB RAM).
- Docker and Docker Compose v2.
- A Google Gemini API Key.
- Local network camera accessible via WireGuard / Tailscale or port forwarding.

## 1. Environment Setup
```bash
git clone https://github.com/emirhanhsrc/SENTRYA.git
cd SENTRYA
cat <<EOF > .env
GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere
EOF
```

## 2. Launching Services
```bash
docker compose up -d --build
```

## 3. Verify Status
```bash
docker compose ps
curl http://localhost:8080/api/v1/cameras
curl http://localhost:8090/health
```
