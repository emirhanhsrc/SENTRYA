# CAMERA CAPABILITIES & HARDWARE VERIFICATION

## 1. Verified Hardware Specifications (OKAM 3038)
- **Manufacturer Core**: VSTARCAM / Eye4 OEM firmware base
- **Tested Physical IP**: `192.168.1.113`
- **Firmware Version**: `2.4`
- **Serial Number**: `VE1835503ZFUK`

## 2. Port & Protocol Audit
| Port | Protocol | Status | Classification | Purpose |
|---|---|---|---|---|
| **10554** | RTSP 1.0 (TCP Interleaved) | **OPEN** | **NATIVE** | Digest Authentication (`admin:admin`). Main 3MP & Sub 360p video + G.711 audio. |
| **10080** | ONVIF Core 2.42 (SOAP 1.2) | **OPEN** | **NATIVE** | Device discovery, capabilities, stream URI query, and continuous PTZ control. |
| **554** | RTSP | **CLOSED** | - | Redirected strictly to port 10554. |
| **80 / 443** | Web HTTP/HTTPS | **CLOSED** | - | No web administrative portal exposed. |

## 3. Streaming & Codecs
- **Main Stream (`PROFILE_000`)**: `rtsp://admin:admin@192.168.1.113:10554/tcp/av0_0`
  - Resolution: `2304x1296` (3 Megapixels, 16:9)
  - Codec: `H.264 (AVC) Main Profile` @ 15 FPS, Bitrate 1024 kbps.
  - Audio: `G.711 PCMA (A-law)` 8000 Hz, 64 kbps, 1 channel.
- **Sub Stream (`PROFILE_001`)**: `rtsp://admin:admin@192.168.1.113:10554/tcp/av0_1`
  - Resolution: `640x360` (360p)
  - Codec: `H.264` @ 15 FPS, Bitrate 512 kbps.

## 4. PTZ & Motor Specifications
- **Interface**: `http://192.168.1.113:10080/onvif/ptz_services`
- **Node Token**: `NODE_000`
- **Pan Range**: 355° continuous velocity (`-1.0` to `1.0`)
- **Tilt Range**: 90° continuous velocity (`-1.0` to `1.0`)
- **Move Commands**: `ContinuousMove`, `Stop`, `GetStatus`
