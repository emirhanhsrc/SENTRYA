package com.sentrya.device;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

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

        return sendSoap(url, soapRequest);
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

        return sendSoap(url, soapRequest);
    }

    private boolean sendSoap(String url, String soapBody) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(2))
                    .header("Content-Type", "application/soap+xml; charset=utf-8")
                    .POST(HttpRequest.BodyPublishers.ofString(soapBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            return response.statusCode() == 200;
        } catch (Exception e) {
            log.error("ONVIF SOAP communication failed: {}", e.getMessage());
            return false;
        }
    }
}
