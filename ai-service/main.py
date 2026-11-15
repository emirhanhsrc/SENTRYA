import os
import io
import asyncio
import json
import logging
from typing import Optional
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
from PIL import Image

logging.basicConfig(level=logging.INFO, format="[%(asctime)s] [%(levelname)s] %(message)s")
logger = logging.getLogger("sentrya-ai")

app = FastAPI(title="SENTRYA AI Multimodal Gateway", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8080")
GO2RTC_URL = os.getenv("GO2RTC_URL", "http://localhost:1984")

# Gemini Function Declarations for Tool Calling
SENTRYA_TOOLS = [
    {
        "name": "move_camera",
        "description": "Pan or tilt the PTZ camera in a specific direction.",
        "parameters": {
            "type": "OBJECT",
            "properties": {
                "direction": {
                    "type": "STRING",
                    "description": "Direction to move: 'left', 'right', 'up', or 'down'",
                    "enum": ["left", "right", "up", "down"]
                },
                "speed": {
                    "type": "NUMBER",
                    "description": "Motor movement speed from 0.1 to 1.0 (default 0.5)"
                }
            },
            "required": ["direction"]
        }
    },
    {
        "name": "stop_camera",
        "description": "Immediately stop ongoing pan or tilt motion of the camera.",
        "parameters": {
            "type": "OBJECT",
            "properties": {}
        }
    },
    {
        "name": "control_smart_device",
        "description": "Turn on, off, or adjust a smart home device (light, vacuum, plug).",
        "parameters": {
            "type": "OBJECT",
            "properties": {
                "device": {"type": "STRING", "description": "Name of device (e.g. 'salon_isigi', 'supurge')"},
                "action": {"type": "STRING", "description": "Action: 'turn_on', 'turn_off', 'start', 'stop'"}
            },
            "required": ["device", "action"]
        }
    }
]

async def execute_tool(name: str, args: dict) -> dict:
    """Dispatches tool execution to the SENTRYA Java backend."""
    logger.info(f"Executing tool {name} with args: {args}")
    async with httpx.AsyncClient(timeout=4.0) as client:
        try:
            if name == "move_camera":
                dir_val = args.get("direction", "").lower()
                speed = float(args.get("speed", 0.5))
                pan, tilt = 0.0, 0.0
                if dir_val == "left": pan = -speed
                elif dir_val == "right": pan = speed
                elif dir_val == "up": tilt = speed
                elif dir_val == "down": tilt = -speed

                res = await client.post(f"{BACKEND_URL}/api/v1/cameras/okam-3038-default/ptz/move", json={"pan": pan, "tilt": tilt, "zoom": 0.0})
                return res.json()

            elif name == "stop_camera":
                res = await client.post(f"{BACKEND_URL}/api/v1/cameras/okam-3038-default/ptz/stop")
                return res.json()

            elif name == "control_smart_device":
                logger.info(f"Smart home action: {args}")
                return {"status": "SUCCESS", "device": args.get("device"), "executed_action": args.get("action")}
        except Exception as e:
            logger.error(f"Tool execution failed: {e}")
            return {"status": "ERROR", "message": str(e)}

    return {"status": "UNKNOWN_TOOL"}

async def fetch_camera_frame() -> Optional[bytes]:
    """Fetches high resolution JPEG snapshot from go2rtc live stream."""
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            res = await client.get(f"{GO2RTC_URL}/api/frame.jpeg?src=okam_main")
            if res.status_code == 200 and len(res.content) > 0:
                return res.content
    except Exception as e:
        logger.warn(f"Failed to fetch live frame from go2rtc: {e}")
    return None

class QuestionRequest(BaseModel):
    question: str
    camera_id: str = "okam-3038-default"

@app.get("/health")
def health():
    return {"status": "UP", "service": "sentrya-ai-gateway", "has_api_key": bool(GEMINI_API_KEY)}

@app.post("/api/v1/ai/ask-scene")
async def ask_scene(req: QuestionRequest):
    """Answers questions about what the camera currently sees using Gemini Vision."""
    frame_bytes = await fetch_camera_frame()
    
    # System prompt enforcing strict observation facts
    system_instruction = (
        "Sen SENTRYA Akıllı Kamera Asistanısın. Türkçe konuşuyorsun. "
        "Görüntüyü dikkatle incele. Yalnızca doğrudan gördüğün gerçekleri söyle. "
        "Varsayımda bulunma, emin olmadığın şeyleri 'Görüntüden kesin olarak anlaşılamıyor' şeklinde belirt. "
        "Kullanıcının sorusuna net ve profesyonel bir güvenlik uzmanı gibi yanıt ver."
    )

    # Use Google Gemini API directly
    if not GEMINI_API_KEY:
        return {
            "answer": "Gemini API anahtarı (GEMINI_API_KEY) yapılandırılmamış. Lütfen ortam değişkenini tanımlayın.",
            "has_frame": frame_bytes is not None
        }

    try:
        import base64
        headers = {"Content-Type": "application/json"}
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={GEMINI_API_KEY}"

        parts = [{"text": req.question}]
        if frame_bytes:
            b64_img = base64.b64encode(frame_bytes).decode("utf-8")
            parts.append({
                "inline_data": {
                    "mime_type": "image/jpeg",
                    "data": b64_img
                }
            })

        payload = {
            "system_instruction": {"parts": [{"text": system_instruction}]},
            "contents": [{"parts": parts}]
        }

        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.post(url, headers=headers, json=payload)
            if res.status_code == 200:
                data = res.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"]
                return {"answer": text, "has_frame": True}
            else:
                logger.error(f"Gemini API error: {res.status_code} - {res.text}")
                return {"answer": f"Gemini API Hatası ({res.status_code}): {res.text[:200]}", "has_frame": False}
    except Exception as e:
        logger.error(f"Scene query failed: {e}")
        return {"answer": f"Analiz sırasında hata oluştu: {str(e)}", "has_frame": False}

@app.websocket("/ws/live-chat")
async def websocket_live_chat(websocket: WebSocket):
    """Bidirectional WebSocket connection for live speech/text interactions with Gemini."""
    await websocket.accept()
    logger.info("New WebSocket client connected to SENTRYA Live Assistant")
    try:
        while True:
            msg = await websocket.receive_text()
            data = json.loads(msg)
            query = data.get("text", "")
            
            # Check for direct camera commands in user intent
            q_lower = query.lower()
            if "sağa" in q_lower or "sağ" in q_lower:
                await execute_tool("move_camera", {"direction": "right", "speed": 0.5})
                await asyncio.sleep(1.0)
                await execute_tool("stop_camera", {})
                await websocket.send_text(json.dumps({"type": "answer", "text": "Kamerayı sağa çevirdim."}))
                continue
            elif "sola" in q_lower or "sol" in q_lower:
                await execute_tool("move_camera", {"direction": "left", "speed": 0.5})
                await asyncio.sleep(1.0)
                await execute_tool("stop_camera", {})
                await websocket.send_text(json.dumps({"type": "answer", "text": "Kamerayı sola çevirdim."}))
                continue
            elif "yukarı" in q_lower:
                await execute_tool("move_camera", {"direction": "up", "speed": 0.5})
                await asyncio.sleep(0.8)
                await execute_tool("stop_camera", {})
                await websocket.send_text(json.dumps({"type": "answer", "text": "Kamerayı yukarı kaldırdım."}))
                continue
            elif "aşağı" in q_lower:
                await execute_tool("move_camera", {"direction": "down", "speed": 0.5})
                await asyncio.sleep(0.8)
                await execute_tool("stop_camera", {})
                await websocket.send_text(json.dumps({"type": "answer", "text": "Kamerayı aşağı indirdim."}))
                continue

            # Query Gemini with current live camera snapshot
            res = await ask_scene(QuestionRequest(question=query))
            await websocket.send_text(json.dumps({"type": "answer", "text": res.get("answer", "")}))

    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8090, reload=False)
