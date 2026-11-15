package com.sentrya.device;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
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
        String soapRequest = String.format("""
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tt="http://www.onvif.org/ver10/schema" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:ContinuousMove>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                      <tptz:Velocity>
                        <tt:PanTilt x="%.2f" y="%.2f" space="http://www.onvif.org/ver10/tptz/PanTiltSpaces/VelocityGenericSpace"/>
                        <tt:Zoom x="%.2f" space="http://www.onvif.org/ver10/tptz/ZoomSpaces/VelocityGenericSpace"/>
                      </tptz:Velocity>
                      <tptz:Timeout>PT5S</tptz:Timeout>
                    </tptz:ContinuousMove>
                  </s:Body>
                </s:Envelope>
                """, pan, tilt, zoom);

        return sendSoap(url, soapRequest) != null;
    }

    public boolean relativeMove(String host, int port, double pan, double tilt) {
        String url = String.format("http://%s:%d/onvif/ptz_services", host, port);
        String soapRequest = String.format("""
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tt="http://www.onvif.org/ver10/schema" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:RelativeMove>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                      <tptz:Translation>
                        <tt:PanTilt x="%.2f" y="%.2f" space="http://www.onvif.org/ver10/tptz/PanTiltSpaces/TranslationGenericSpace"/>
                      </tptz:Translation>
                    </tptz:RelativeMove>
                  </s:Body>
                </s:Envelope>
                """, pan, tilt);

        return sendSoap(url, soapRequest) != null;
    }

    public boolean relativeZoom(String host, int port, double zoomStep) {
        String url = String.format("http://%s:%d/onvif/ptz_services", host, port);
        String soapRequest = String.format("""
                <?xml version="1.0" encoding="utf-8"?>
                <s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" xmlns:tt="http://www.onvif.org/ver10/schema" xmlns:tptz="http://www.onvif.org/ver20/ptz/wsdl">
                  <s:Body>
                    <tptz:RelativeMove>
                      <tptz:ProfileToken>PROFILE_000</tptz:ProfileToken>
                      <tptz:Translation>
                        <tt:Zoom x="%.2f" space="http://www.onvif.org/ver10/tptz/ZoomSpaces/TranslationGenericSpace"/>
                      </tptz:Translation>
                    </tptz:RelativeMove>
                  </s:Body>
                </s:Envelope>
                """, zoomStep);

        return sendSoap(url, soapRequest) != null;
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

    private void extractTag(String xml, String tagName, Map<String, Object> map) {
        Matcher m = Pattern.compile("<(?:tt:)?" + tagName + ">(\\d+)</(?:tt:)?" + tagName + ">").matcher(xml);
        if (m.find()) {
            map.put(tagName.toLowerCase(), Integer.parseInt(m.group(1)));
        }
    }

    private void extractStringTag(String xml, String tagName, Map<String, Object> map) {
        Matcher m = Pattern.compile("<(?:tt:)?" + tagName + ">([^<]+)</(?:tt:)?" + tagName + ">").matcher(xml);
        if (m.find()) {
            map.put(tagName.toLowerCase(), m.group(1));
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
