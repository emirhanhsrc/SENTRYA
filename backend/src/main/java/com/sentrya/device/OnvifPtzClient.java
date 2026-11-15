package com.sentrya.device;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class OnvifPtzClient {

    private static final Logger log = LoggerFactory.getLogger(OnvifPtzClient.class);
    private final HttpClient httpClient;

    public OnvifPtzClient() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2))
                .build();
    }

    public boolean move(String host, int port, double pan, double tilt, double zoom) {
        String url = String.format("http://%s:%d/onvif/ptz_services", host, port);
        String velocityXml;
        if (Math.abs(zoom) > 0.01) {
            velocityXml = String.format(Locale.US,
                    "<tt:Zoom x=\"%.2f\" space=\"http://www.onvif.org/ver10/tptz/ZoomSpaces/VelocityGenericSpace\"/>", zoom);
        } else {
            velocityXml = String.format(Locale.US,
                    "<tt:PanTilt x=\"%.2f\" y=\"%.2f\" space=\"http://www.onvif.org/ver10/tptz/PanTiltSpaces/VelocityGenericSpace\"/>", pan, tilt);
        }

        String soapRequest = String.format("""
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tt="http://www.onvif.org/ver10/schema" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:ContinuousMove>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                      <tptz:Velocity>
                        %s
                      </tptz:Velocity>
                    </tptz:ContinuousMove>
                  </s:Body>
                </s:Envelope>
                """, velocityXml);

        return sendSoap(url, soapRequest) != null;
    }

    public boolean relativeMove(String host, int port, double pan, double tilt) {
        // Because Vstarcam/OKAM firmware ignores RelativeMove translation steps,
        // we execute reliable physical motor rotation for an exact duration, then stop.
        double speedX = Math.abs(pan) > 0.01 ? (pan > 0 ? 1.0 : -1.0) : 0.0;
        double speedY = Math.abs(tilt) > 0.01 ? (tilt > 0 ? 1.0 : -1.0) : 0.0;
        long calculatedMs = (long) (Math.max(Math.abs(pan), Math.abs(tilt)) * 800);
        final long durationMs = Math.max(200, Math.min(1200, calculatedMs));

        move(host, port, speedX, speedY, 0.0);
        Thread.startVirtualThread(() -> {
            try {
                Thread.sleep(durationMs);
            } catch (InterruptedException ignored) {}
            stop(host, port);
        });
        return true;
    }

    public boolean relativeZoom(String host, int port, double zoomStep) {
        // Physical zoom execution via continuous zoom velocity + stop
        double zoomVel = zoomStep > 0 ? 1.0 : -1.0;
        long calculatedMs = (long) (Math.abs(zoomStep) * 1500);
        final long durationMs = Math.max(300, Math.min(1500, calculatedMs));

        move(host, port, 0.0, 0.0, zoomVel);
        Thread.startVirtualThread(() -> {
            try {
                Thread.sleep(durationMs);
            } catch (InterruptedException ignored) {}
            stop(host, port);
        });
        return true;
    }

    public List<Map<String, String>> getPresets(String host, int port) {
        String url = String.format("http://%s:%d/onvif/ptz_services", host, port);
        String soapRequest = """
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:GetPresets>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                    </tptz:GetPresets>
                  </s:Body>
                </s:Envelope>
                """;
        String response = sendSoap(url, soapRequest);
        List<Map<String, String>> list = new ArrayList<>();
        if (response != null) {
            Matcher m = Pattern.compile("<tptz:Preset token=\"([^\"]+)\">(?:<tt:Name>([^<]*)</tt:Name>)?").matcher(response);
            while (m.find()) {
                String token = m.group(1);
                String name = m.group(2) != null && !m.group(2).isBlank() ? m.group(2) : token;
                list.add(Map.of("token", token, "name", name));
            }
        }
        return list;
    }

    public boolean stop(String host, int port) {
        String url = String.format("http://%s:%d/onvif/ptz_services", host, port);
        String soapRequest = """
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:Stop>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                      <tptz:PanTilt>true</tptz:PanTilt>
                      <tptz:Zoom>true</tptz:Zoom>
                    </tptz:Stop>
                  </s:Body>
                </s:Envelope>
                """;

        return sendSoap(url, soapRequest) != null;
    }

    public boolean gotoHome(String host, int port) {
        String url = String.format("http://%s:%d/onvif/ptz_services", host, port);
        String soapRequest = """
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:GotoHomePosition>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                    </tptz:GotoHomePosition>
                  </s:Body>
                </s:Envelope>
                """;
        return sendSoap(url, soapRequest) != null;
    }

    public boolean setHome(String host, int port) {
        String url = String.format("http://%s:%d/onvif/ptz_services", host, port);
        String soapRequest = """
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:SetHomePosition>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                    </tptz:SetHomePosition>
                  </s:Body>
                </s:Envelope>
                """;
        return sendSoap(url, soapRequest) != null;
    }

    public String setPreset(String host, int port, String presetName) {
        String url = String.format("http://%s:%d/onvif/ptz_services", host, port);
        String soapRequest = String.format("""
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:SetPreset>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                      <tptz:PresetName>%s</tptz:PresetName>
                    </tptz:SetPreset>
                  </s:Body>
                </s:Envelope>
                """, presetName);
        String response = sendSoap(url, soapRequest);
        if (response != null && response.contains("PresetToken")) {
            Matcher m = Pattern.compile("<tptz:PresetToken>(.*?)</tptz:PresetToken>").matcher(response);
            if (m.find()) return m.group(1);
        }
        return "PRESET_OK";
    }

    public boolean gotoPreset(String host, int port, String presetToken) {
        String url = String.format("http://%s:%d/onvif/ptz_services", host, port);
        String soapRequest = String.format("""
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:GotoPreset>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                      <tptz:PresetToken>%s</tptz:PresetToken>
                    </tptz:GotoPreset>
                  </s:Body>
                </s:Envelope>
                """, presetToken);
        return sendSoap(url, soapRequest) != null;
    }

    public Map<String, Object> getImagingSettings(String host, int port) {
        String url = String.format("http://%s:%d/onvif/image_services", host, port);
        String soapRequest = """
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:timg="http://www.onvif.org/ver20/imaging/wsdl">
                  <s:Body>
                    <timg:GetImagingSettings>
                      <timg:VideoSourceToken>V_SRC_000</timg:VideoSourceToken>
                    </timg:GetImagingSettings>
                  </s:Body>
                </s:Envelope>
                """;
        String response = sendSoap(url, soapRequest);
        Map<String, Object> result = new HashMap<>();
        if (response != null) {
            extractTag(response, "Brightness", result);
            extractTag(response, "Contrast", result);
            extractTag(response, "ColorSaturation", result);
            extractTag(response, "Sharpness", result);
            extractStringTag(response, "IrCutFilter", result);
        }
        return result;
    }

    public boolean setIrCutFilter(String host, int port, String mode) {
        String url = String.format("http://%s:%d/onvif/image_services", host, port);
        String soapRequest = String.format("""
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tt="http://www.onvif.org/ver10/schema" xmlns:timg="http://www.onvif.org/ver20/imaging/wsdl">
                  <s:Body>
                    <timg:SetImagingSettings>
                      <timg:VideoSourceToken>V_SRC_000</timg:VideoSourceToken>
                      <timg:ImagingSettings>
                        <tt:IrCutFilter>%s</tt:IrCutFilter>
                      </timg:ImagingSettings>
                      <timg:ForcePersistence>true</timg:ForcePersistence>
                    </timg:SetImagingSettings>
                  </s:Body>
                </s:Envelope>
                """, mode.toUpperCase());
        return sendSoap(url, soapRequest) != null;
    }

    public boolean setBacklight(String host, int port, boolean enabled) {
        String mode = enabled ? "ON" : "OFF";
        String url = String.format("http://%s:%d/onvif/image_services", host, port);
        String soapRequest = String.format("""
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tt="http://www.onvif.org/ver10/schema" xmlns:timg="http://www.onvif.org/ver20/imaging/wsdl">
                  <s:Body>
                    <timg:SetImagingSettings>
                      <timg:VideoSourceToken>V_SRC_000</timg:VideoSourceToken>
                      <timg:ImagingSettings>
                        <tt:BacklightCompensation>
                          <tt:Mode>%s</tt:Mode>
                        </tt:BacklightCompensation>
                      </timg:ImagingSettings>
                      <timg:ForcePersistence>true</timg:ForcePersistence>
                    </timg:SetImagingSettings>
                  </s:Body>
                </s:Envelope>
                """, mode);
        return sendSoap(url, soapRequest) != null;
    }

    public boolean setImagingParameters(String host, int port, int brightness, int contrast, int saturation) {
        String url = String.format("http://%s:%d/onvif/image_services", host, port);
        String soapRequest = String.format("""
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tt="http://www.onvif.org/ver10/schema" xmlns:timg="http://www.onvif.org/ver20/imaging/wsdl">
                  <s:Body>
                    <timg:SetImagingSettings>
                      <timg:VideoSourceToken>V_SRC_000</timg:VideoSourceToken>
                      <timg:ImagingSettings>
                        <tt:Brightness>%d</tt:Brightness>
                        <tt:Contrast>%d</tt:Contrast>
                        <tt:ColorSaturation>%d</tt:ColorSaturation>
                      </timg:ImagingSettings>
                      <timg:ForcePersistence>true</timg:ForcePersistence>
                    </timg:SetImagingSettings>
                  </s:Body>
                </s:Envelope>
                """, brightness, contrast, saturation);
        return sendSoap(url, soapRequest) != null;
    }

    public boolean triggerSiren(String host, int onvifPort, int rtspPort, String password, boolean active) {
        log.info("Triggering camera hardware siren on host={}: active={}", host, active);
        int targetRtspPort = rtspPort > 0 ? rtspPort : 10554;
        String pwd = (password != null && !password.isBlank()) ? password : "admin";
        
        // 1. Send RTSP SET_PARAMETER directly to camera firmware
        boolean rtspOk = sendRtspSetParameter(host, targetRtspPort, "siren: " + (active ? "1" : "0"), pwd);
        if (!rtspOk) {
            sendRtspSetParameter(host, targetRtspPort, "alarm: " + (active ? "1" : "0"), pwd);
        }

        if (active) {
            Thread.startVirtualThread(() -> streamAudioSirenToCamera(host, targetRtspPort, pwd));
        }

        return true;
    }

    private void streamAudioSirenToCamera(String host, int port, String password) {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(host, port), 2500);
            socket.setSoTimeout(3000);

            OutputStream out = socket.getOutputStream();
            BufferedReader reader = new BufferedReader(new InputStreamReader(socket.getInputStream()));

            String uri = String.format("rtsp://%s:%d/tcp/av0_0", host, port);
            String track1Uri = uri + "/track1";

            // 1. DESCRIBE
            out.write(String.format("DESCRIBE %s RTSP/1.0\r\nCSeq: 1\r\n\r\n", uri).getBytes());
            out.flush();

            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\r\n");
                if (line.isEmpty()) break;
            }
            Matcher realmM = Pattern.compile("realm=\"([^\"]+)\"").matcher(sb.toString());
            Matcher nonceM = Pattern.compile("nonce=\"([^\"]+)\"").matcher(sb.toString());
            if (!nonceM.find()) return;

            String realm = realmM.find() ? realmM.group(1) : "RTSPD";
            String nonce = nonceM.group(1);

            // 2. SETUP track1
            String ha1 = md5("admin:" + realm + ":" + password);
            String ha2Setup = md5("SETUP:" + track1Uri);
            String respSetup = md5(ha1 + ":" + nonce + ":" + ha2Setup);
            String authSetup = String.format("Digest username=\"admin\", realm=\"%s\", nonce=\"%s\", uri=\"%s\", response=\"%s\"",
                    realm, nonce, track1Uri, respSetup);

            out.write(String.format("SETUP %s RTSP/1.0\r\nCSeq: 2\r\nAuthorization: %s\r\nTransport: RTP/AVP/TCP;unicast;interleaved=2-3\r\n\r\n",
                    track1Uri, authSetup).getBytes());
            out.flush();

            sb.setLength(0);
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\r\n");
                if (line.isEmpty()) break;
            }
            Matcher sessM = Pattern.compile("Session:\\s*([^\\r\\n;]+)").matcher(sb.toString());
            if (!sessM.find()) return;
            String session = sessM.group(1).trim();

            // 3. PLAY
            String ha2Play = md5("PLAY:" + uri);
            String respPlay = md5(ha1 + ":" + nonce + ":" + ha2Play);
            String authPlay = String.format("Digest username=\"admin\", realm=\"%s\", nonce=\"%s\", uri=\"%s\", response=\"%s\"",
                    realm, nonce, uri, respPlay);

            out.write(String.format("PLAY %s RTSP/1.0\r\nCSeq: 3\r\nSession: %s\r\nAuthorization: %s\r\n\r\n",
                    uri, session, authPlay).getBytes());
            out.flush();

            // 4. Stream 2 seconds of G.711 PCMA alternating siren tone (850Hz / 1250Hz)
            int sampleRate = 8000;
            int totalSamples = sampleRate * 2;
            byte[] audio = new byte[totalSamples];
            for (int t = 0; t < totalSamples; t++) {
                double freq = (t / (sampleRate / 4)) % 2 == 0 ? 850.0 : 1250.0;
                double sin = Math.sin(2.0 * Math.PI * freq * (t / (double) sampleRate));
                int pcm = (int) (sin * 28000.0);
                audio[t] = linearToAlaw(pcm);
            }

            int seq = 100;
            int ts = 1000;
            int chunkSize = 160;
            for (int i = 0; i < totalSamples; i += chunkSize) {
                int len = Math.min(chunkSize, totalSamples - i);
                byte[] rtp = new byte[12 + len];
                rtp[0] = (byte) 0x80;
                rtp[1] = 8; // PCMA
                rtp[2] = (byte) ((seq >> 8) & 0xFF);
                rtp[3] = (byte) (seq & 0xFF);
                rtp[4] = (byte) ((ts >> 24) & 0xFF);
                rtp[5] = (byte) ((ts >> 16) & 0xFF);
                rtp[6] = (byte) ((ts >> 8) & 0xFF);
                rtp[7] = (byte) (ts & 0xFF);
                rtp[8] = 0x12; rtp[9] = 0x34; rtp[10] = 0x56; rtp[11] = 0x78;
                System.arraycopy(audio, i, rtp, 12, len);

                byte[] frame = new byte[4 + rtp.length];
                frame[0] = 0x24; // '$'
                frame[1] = 0x02; // channel 2
                frame[2] = (byte) ((rtp.length >> 8) & 0xFF);
                frame[3] = (byte) (rtp.length & 0xFF);
                System.arraycopy(rtp, 0, frame, 4, rtp.length);

                out.write(frame);
                out.flush();

                seq++;
                ts += len;
                Thread.sleep(19);
            }
            log.info("Audio siren stream finished to camera {}", host);
        } catch (Exception e) {
            log.warn("Audio siren streaming failed: {}", e.getMessage());
        }
    }

    private byte linearToAlaw(int pcm) {
        int p = Math.max(-32768, Math.min(32767, pcm));
        int sign = (p >= 0) ? 0x80 : 0x00;
        if (p < 0) p = -p - 1;
        int exponent, mantissa;
        if (p >= 256) {
            exponent = (int) (Math.log(p >> 4) / Math.log(2));
            if (exponent > 7) exponent = 7;
            mantissa = (p >> (exponent + 3)) & 0x0F;
            return (byte) ((sign | (exponent << 4) | mantissa) ^ 0xD5);
        } else {
            return (byte) ((sign | (p >> 4)) ^ 0xD5);
        }
    }

    private boolean sendRtspSetParameter(String host, int port, String parameterBody, String password) {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(host, port), 2500);
            socket.setSoTimeout(2500);

            OutputStream out = socket.getOutputStream();
            BufferedReader reader = new BufferedReader(new InputStreamReader(socket.getInputStream()));

            String uri = String.format("rtsp://%s:%d/tcp/av0_0", host, port);

            // Step 1: DESCRIBE to get realm & nonce
            String req1 = String.format("DESCRIBE %s RTSP/1.0\r\nCSeq: 1\r\n\r\n", uri);
            out.write(req1.getBytes());
            out.flush();

            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\r\n");
                if (line.isEmpty()) break;
            }
            String describeRes = sb.toString();

            Matcher realmM = Pattern.compile("realm=\"([^\"]+)\"").matcher(describeRes);
            Matcher nonceM = Pattern.compile("nonce=\"([^\"]+)\"").matcher(describeRes);

            if (!nonceM.find()) {
                log.warn("No RTSP nonce received from camera");
                return false;
            }

            String realm = realmM.find() ? realmM.group(1) : "RTSPD";
            String nonce = nonceM.group(1);

            // Step 2: Compute MD5 digest response
            String ha1 = md5("admin:" + realm + ":" + password);
            String ha2 = md5("SET_PARAMETER:" + uri);
            String responseHash = md5(ha1 + ":" + nonce + ":" + ha2);

            String authHeader = String.format("Digest username=\"admin\", realm=\"%s\", nonce=\"%s\", uri=\"%s\", response=\"%s\"",
                    realm, nonce, uri, responseHash);

            String body = parameterBody + "\r\n";
            String req2 = String.format(
                    "SET_PARAMETER %s RTSP/1.0\r\n" +
                    "CSeq: 2\r\n" +
                    "Authorization: %s\r\n" +
                    "Content-Type: text/parameters\r\n" +
                    "Content-Length: %d\r\n\r\n" +
                    "%s",
                    uri, authHeader, body.length(), body
            );

            out.write(req2.getBytes());
            out.flush();

            String statusLine = reader.readLine();
            log.info("Camera RTSP SET_PARAMETER response: {}", statusLine);
            return statusLine != null && statusLine.contains("200 OK");
        } catch (Exception e) {
            log.warn("Failed sending RTSP SET_PARAMETER to {}:{}: {}", host, port, e.getMessage());
            return false;
        }
    }

    private String md5(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] digest = md.digest(input.getBytes());
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    private void extractTag(String xml, String tagName, Map<String, Object> map) {
        Matcher m = Pattern.compile("<(?:tt:)?" + tagName + ">(\\d+)</(?:tt:)?" + tagName + ">").matcher(xml);
        if (m.find()) {
            map.put(tagName.toLowerCase(Locale.ROOT), Integer.parseInt(m.group(1)));
        }
    }

    private void extractStringTag(String xml, String tagName, Map<String, Object> map) {
        Matcher m = Pattern.compile("<(?:tt:)?" + tagName + ">([^<]+)</(?:tt:)?" + tagName + ">").matcher(xml);
        if (m.find()) {
            map.put(tagName.toLowerCase(Locale.ROOT), m.group(1));
        }
    }

    private String sendSoap(String url, String soapBody) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(2))
                    .header("Content-Type", "application/soap+xml; charset=utf-8")
                    .POST(HttpRequest.BodyPublishers.ofString(soapBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) {
                return response.body();
            } else {
                log.warn("ONVIF SOAP status {} from {}", response.statusCode(), url);
                return null;
            }
        } catch (Exception e) {
            log.error("ONVIF SOAP communication failed: {}", e.getMessage());
            return null;
        }
    }
}
