package com.sentrya.web;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@RestController
@RequestMapping("/api/v1/ai")
@CrossOrigin(origins = "*")
public class AiProxyController {

    private final HttpClient httpClient;
    private final String aiServiceUrl;

    public AiProxyController(@Value("${sentrya.ai-service.url:http://localhost:8090}") String aiServiceUrl) {
        this.aiServiceUrl = aiServiceUrl;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
    }

    @PostMapping("/ask")
    public ResponseEntity<String> askScene(@RequestBody String questionJson) {
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(aiServiceUrl + "/api/v1/ai/ask-scene"))
                    .timeout(Duration.ofSeconds(15))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(questionJson))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            return ResponseEntity.status(res.statusCode()).body(res.body());
        } catch (Exception e) {
            return ResponseEntity.ok("{\"answer\":\"Yapay zeka servisi şu an meşgul veya çevrimdışı: " + e.getMessage() + "\"}");
        }
    }
}
