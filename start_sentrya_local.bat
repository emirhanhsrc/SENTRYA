@echo off
title SENTRYA Local Launcher
color 0b
echo ========================================================
echo        SENTRYA PRIVATE AI CAMERA PLATFORM
echo               LOCAL LAUNCH SEQUENCE
echo ========================================================
echo.

echo [1/3] Starting go2rtc Streaming Bridge (:1984, :8554, :8555)...
start "SENTRYA - go2rtc" cmd /k "go2rtc.exe -config config\go2rtc.yaml"
ping 127.0.0.1 -n 3 >nul

echo [2/3] Starting SENTRYA Backend & Web Console (:8080)...
start "SENTRYA - Backend & Web" cmd /k "java -jar backend\target\sentrya-backend-1.0.0.jar"
ping 127.0.0.1 -n 4 >nul

echo [3/3] Starting AI Multimodal Gateway (:8090)...
start "SENTRYA - AI Gateway" cmd /k "cd ai-service && python -m uvicorn main:app --port 8090"
ping 127.0.0.1 -n 3 >nul

echo.
echo ========================================================
echo  All SENTRYA Services are running!
echo.
echo  -> SENTRYA Web Console: http://localhost:8080
echo  -> Dev Frontend:        http://localhost:3000
echo  -> go2rtc Streaming UI: http://localhost:1984
echo  -> AI Multimodal API:   http://localhost:8090
echo ========================================================
echo.
start http://localhost:8080
