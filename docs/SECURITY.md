# SECURITY & AIR-GAP HARDENING

## 1. Zero Manufacturer Cloud Dependency
- OKAM / Xiaomi OEM firmware connects to overseas P2P servers by default.
- SENTRYA isolates the camera on a private subnet or blocks WAN outbound traffic at the router firewall.
- RTSP port `10554` and ONVIF port `10080` are strictly bound locally and accessed only by `go2rtc` and `sentrya-backend`.

## 2. Remote VPS Security Architecture
- The remote VPS runs behind HTTPS/WSS with TLS 1.3 termination.
- Camera access from local home network to remote VPS uses an encrypted **WireGuard** or **Tailscale** tunnel.
- Camera credentials are never transmitted to browser clients.

## 3. Strict Tool Execution Sandbox
- Gemini is never granted raw shell or database access.
- All hardware actions are dispatched through the validated `backend` REST API with strict boundary checking (e.g. pan velocity clamped between `-1.0` and `1.0`).
