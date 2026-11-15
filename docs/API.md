# SENTRYA API CONTRACTS & TOOL SPECIFICATION

## 1. Backend REST API (Port 8080)
- `GET /api/v1/cameras` — Returns list of registered cameras and live connectivity state.
- `POST /api/v1/cameras/{id}/ptz/move` — Body: `{"pan": -1.0 to 1.0, "tilt": -1.0 to 1.0, "zoom": 0.0}`. Dispatches ONVIF `ContinuousMove` SOAP packet.
- `POST /api/v1/cameras/{id}/ptz/stop` — Halts camera motor movement immediately.
- `GET /api/v1/stream/status` — Returns active WebRTC and RTSP session metrics from `go2rtc`.
- `GET /api/v1/recordings` — Lists recorded fMP4 segments.

## 2. AI Multimodal Service (Port 8090)
- `GET /health` — Service health and Gemini API key status.
- `POST /api/v1/ai/ask-scene` — Body: `{"question": "Kapıda kim var?", "camera_id": "okam-3038-default"}`. Captures live frame from go2rtc and queries Gemini Vision.
- `WebSocket /ws/live-chat` — Full duplex audio and text session with Gemini.

## 3. Gemini Function Calling Tools
```json
[
  {
    "name": "move_camera",
    "description": "Pan or tilt the PTZ camera.",
    "parameters": {
      "type": "OBJECT",
      "properties": {
        "direction": {"type": "STRING", "enum": ["left", "right", "up", "down"]},
        "speed": {"type": "NUMBER"}
      },
      "required": ["direction"]
    }
  },
  {
    "name": "stop_camera",
    "description": "Stop camera movement.",
    "parameters": {"type": "OBJECT", "properties": {}}
  }
]
```
