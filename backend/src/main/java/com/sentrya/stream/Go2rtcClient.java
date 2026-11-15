package com.sentrya.stream;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Service
public class Go2rtcClient {

    private static final Logger log = LoggerFactory.getLogger(Go2rtcClient.class);
    private final HttpClient httpClient;
    private final String go2rtcUrl;

    public Go2rtcClient(@Value("${sentrya.go2rtc.url:http://localhost:1984}") String go2rtcUrl) {
        this.go2rtcUrl = go2rtcUrl;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2))
                .build();
    }

    public String getStreams() {
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(go2rtcUrl + "/api/streams"))
                    .timeout(Duration.ofSeconds(3))
                    .GET()
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            return res.body();
        } catch (Exception e) {
            log.warn("go2rtc streams unavailable: {}", e.getMessage());
            return "{}";
        }
    }

    public String negotiateWebRtc(String src, String sdpOffer) {
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(go2rtcUrl + "/api/webrtc?src=" + src))
                    .timeout(Duration.ofSeconds(5))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(sdpOffer))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            return res.body();
        } catch (Exception e) {
            log.error("go2rtc WebRTC negotiation failed: {}", e.getMessage());
            return "";
        }
    }

    public byte[] getSnapshot(String src) {
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(go2rtcUrl + "/api/frame.jpeg?src=" + src))
                    .timeout(Duration.ofSeconds(4))
                    .GET()
                    .build();
            HttpResponse<byte[]> res = httpClient.send(req, HttpResponse.BodyHandlers.ofByteArray());
            if (res.statusCode() == 200) {
                return res.body();
            }
        } catch (Exception e) {
            log.error("go2rtc snapshot capture failed: {}", e.getMessage());
        }
        return new byte[0];
    }
}
