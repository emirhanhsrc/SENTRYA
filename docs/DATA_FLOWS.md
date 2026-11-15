# SENTRYA DATA FLOW SPECIFICATION

```mermaid
sequenceDiagram
    autonumber
    actor User as User Browser
    participant FE as SENTRYA Web Console (:3000)
    participant G2R as go2rtc (:1984)
    participant BE as SENTRYA Backend (:8080)
    participant AI as AI Gateway (:8090)
    participant GEMINI as Google Gemini Live API
    participant CAM as OKAM 3038 (192.168.1.113)

    Note over User,CAM: 1. Live WebRTC Viewing
    FE->>G2R: WebRTC SDP Offer (/api/webrtc?src=okam_main)
    G2R-->>FE: WebRTC SDP Answer (H.264 Main 2304x1296)
    G2R->>FE: Sub-second Live Video Stream

    Note over User,CAM: 2. PTZ Motor Control
    User->>FE: Hold "Tilt Up" button
    FE->>BE: POST /api/v1/cameras/.../ptz/move (tilt=0.5)
    BE->>CAM: ONVIF SOAP ContinuousMove (Port 10080)
    CAM-->>BE: 200 OK (Motor moves)
    User->>FE: Release button
    FE->>BE: POST /api/v1/cameras/.../ptz/stop
    BE->>CAM: ONVIF SOAP Stop

    Note over User,GEMINI: 3. Multimodal AI Question
    User->>FE: "Kapının önünde kim var?"
    FE->>AI: POST /api/v1/ai/ask-scene
    AI->>G2R: GET /api/frame.jpeg?src=okam_main
    G2R-->>AI: Current 3MP JPEG Keyframe
    AI->>GEMINI: Multimodal Prompt (JPEG Frame + User Question)
    GEMINI-->>AI: Turkish Observation Response
    AI-->>FE: Display Answer & Speech Output
```
