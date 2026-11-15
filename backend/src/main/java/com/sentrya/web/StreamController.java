package com.sentrya.web;

import com.sentrya.stream.Go2rtcClient;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/stream")
@CrossOrigin(origins = "*")
public class StreamController {

    private final Go2rtcClient go2rtcClient;

    public StreamController(Go2rtcClient go2rtcClient) {
        this.go2rtcClient = go2rtcClient;
    }

    @GetMapping("/status")
    public ResponseEntity<String> getStatus() {
        return ResponseEntity.ok(go2rtcClient.getStreams());
    }

    @PostMapping("/webrtc")
    public ResponseEntity<String> negotiateWebRtc(
            @RequestParam(defaultValue = "okam_main") String src,
            @RequestBody String sdpOffer
    ) {
        String answer = go2rtcClient.negotiateWebRtc(src, sdpOffer);
        return ResponseEntity.ok(answer);
    }

    @GetMapping(value = "/snapshot", produces = MediaType.IMAGE_JPEG_VALUE)
    public ResponseEntity<byte[]> getSnapshot(@RequestParam(defaultValue = "okam_main") String src) {
        byte[] imageBytes = go2rtcClient.getSnapshot(src);
        if (imageBytes.length == 0) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(imageBytes);
    }
}
