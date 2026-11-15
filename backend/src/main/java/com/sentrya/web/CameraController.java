package com.sentrya.web;

import com.sentrya.device.OnvifPtzClient;
import com.sentrya.domain.Camera;
import com.sentrya.domain.CameraRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/cameras")
@CrossOrigin(origins = "*")
public class CameraController {

    private final CameraRepository cameraRepository;
    private final OnvifPtzClient onvifPtzClient;

    public CameraController(CameraRepository cameraRepository, OnvifPtzClient onvifPtzClient) {
        this.cameraRepository = cameraRepository;
        this.onvifPtzClient = onvifPtzClient;
    }

    @GetMapping
    public List<Camera> getCameras() {
        return cameraRepository.findAll();
    }

    public record PtzRequest(double pan, double tilt, double zoom) {}

    @PostMapping("/{id}/ptz/move")
    public ResponseEntity<Map<String, Object>> movePtz(
            @PathVariable String id,
            @RequestBody PtzRequest req
    ) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.move(cam.getHost(), cam.getOnvifPort(), req.pan(), req.tilt(), req.zoom());
        return ResponseEntity.ok(Map.of("success", ok, "action", "move", "pan", req.pan(), "tilt", req.tilt()));
    }

    @PostMapping("/{id}/ptz/stop")
    public ResponseEntity<Map<String, Object>> stopPtz(@PathVariable String id) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.stop(cam.getHost(), cam.getOnvifPort());
        return ResponseEntity.ok(Map.of("success", ok, "action", "stop"));
    }
}
