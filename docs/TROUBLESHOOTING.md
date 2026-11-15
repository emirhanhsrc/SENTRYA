# TROUBLESHOOTING GUIDE

## 1. WebRTC Video Does Not Play in Browser
- **Cause**: Browser cannot negotiate ICE candidates or UDP port `8555` is blocked.
- **Solution**: Ensure port `8555/udp` and `8555/tcp` are open on the VPS firewall. In `config/go2rtc.yaml`, verify STUN servers are reachable (`stun:stun.l.google.com:19302`).

## 2. PTZ Camera Does Not Respond to Move Commands
- **Cause**: Camera IP or port has changed, or camera rebooted with new DHCP address.
- **Solution**: Verify `192.168.1.113` responds to port 10080. Check `backend` logs:
  ```bash
  docker compose logs backend
  ```

## 3. Gemini Vision Returns "API Key Not Configured"
- **Cause**: `.env` file does not contain a valid `GEMINI_API_KEY`.
- **Solution**: Obtain an API key from Google AI Studio (`aistudio.google.com`) and add `GEMINI_API_KEY=your_key` to `.env`, then restart:
  ```bash
  docker compose restart ai-service
  ```
