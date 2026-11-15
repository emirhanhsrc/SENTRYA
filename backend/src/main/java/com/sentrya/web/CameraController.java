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

    @PostMapping("/{id}/ptz/relative")
    public ResponseEntity<Map<String, Object>> relativePtz(
            @PathVariable String id,
            @RequestBody PtzRequest req
    ) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.relativeMove(cam.getHost(), cam.getOnvifPort(), req.pan(), req.tilt());
        return ResponseEntity.ok(Map.of("success", ok, "action", "relative", "pan", req.pan(), "tilt", req.tilt()));
    }

    public record ZoomRequest(double step) {}

    @PostMapping("/{id}/ptz/zoom")
    public ResponseEntity<Map<String, Object>> zoomPtz(
            @PathVariable String id,
            @RequestBody ZoomRequest req
    ) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.relativeZoom(cam.getHost(), cam.getOnvifPort(), req.step());
        return ResponseEntity.ok(Map.of("success", ok, "action", "zoom", "step", req.step()));
    }

    @PostMapping("/{id}/ptz/stop")
    public ResponseEntity<Map<String, Object>> stopPtz(@PathVariable String id) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.stop(cam.getHost(), cam.getOnvifPort());
        return ResponseEntity.ok(Map.of("success", ok, "action", "stop"));
    }

    @PostMapping("/{id}/ptz/home")
    public ResponseEntity<Map<String, Object>> gotoHome(@PathVariable String id) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.gotoHome(cam.getHost(), cam.getOnvifPort());
        return ResponseEntity.ok(Map.of("success", ok, "action", "gotoHome"));
    }

    @PostMapping("/{id}/ptz/set-home")
    public ResponseEntity<Map<String, Object>> setHome(@PathVariable String id) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.setHome(cam.getHost(), cam.getOnvifPort());
        return ResponseEntity.ok(Map.of("success", ok, "action", "setHome"));
    }

    public record PresetRequest(String name, String token) {}

    @GetMapping("/{id}/ptz/presets")
    public ResponseEntity<List<Map<String, String>>> getPresets(@PathVariable String id) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        List<Map<String, String>> presets = onvifPtzClient.getPresets(cam.getHost(), cam.getOnvifPort());
        return ResponseEntity.ok(presets);
    }

    @PostMapping("/{id}/ptz/presets/save")
    public ResponseEntity<Map<String, Object>> savePreset(@PathVariable String id, @RequestBody PresetRequest req) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        String token = onvifPtzClient.setPreset(cam.getHost(), cam.getOnvifPort(), req.name() != null ? req.name() : "Preset_1");
        return ResponseEntity.ok(Map.of("success", true, "token", token));
    }

    @PostMapping("/{id}/ptz/presets/goto")
    public ResponseEntity<Map<String, Object>> gotoPreset(@PathVariable String id, @RequestBody PresetRequest req) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.gotoPreset(cam.getHost(), cam.getOnvifPort(), req.token() != null ? req.token() : "PRESET_0");
        return ResponseEntity.ok(Map.of("success", ok, "action", "gotoPreset", "token", req.token()));
    }

    @GetMapping("/{id}/imaging")
    public ResponseEntity<Map<String, Object>> getImaging(@PathVariable String id) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        Map<String, Object> settings = onvifPtzClient.getImagingSettings(cam.getHost(), cam.getOnvifPort());
        return ResponseEntity.ok(settings);
    }

    public record IrCutRequest(String mode) {}

    @PostMapping("/{id}/imaging/ir-cut")
    public ResponseEntity<Map<String, Object>> setIrCut(@PathVariable String id, @RequestBody IrCutRequest req) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.setIrCutFilter(cam.getHost(), cam.getOnvifPort(), req.mode() != null ? req.mode() : "AUTO");
        return ResponseEntity.ok(Map.of("success", ok, "mode", req.mode()));
    }

    public record BacklightRequest(boolean enabled) {}

    @PostMapping("/{id}/imaging/backlight")
    public ResponseEntity<Map<String, Object>> setBacklight(@PathVariable String id, @RequestBody BacklightRequest req) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.setBacklight(cam.getHost(), cam.getOnvifPort(), req.enabled());
        return ResponseEntity.ok(Map.of("success", ok, "enabled", req.enabled()));
    }

    public record ImageParamsRequest(int brightness, int contrast, int saturation) {}

    @PostMapping("/{id}/imaging/parameters")
    public ResponseEntity<Map<String, Object>> setParameters(@PathVariable String id, @RequestBody ImageParamsRequest req) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean ok = onvifPtzClient.setImagingParameters(cam.getHost(), cam.getOnvifPort(), req.brightness(), req.contrast(), req.saturation());
        return ResponseEntity.ok(Map.of("success", ok));
    }

    public record SirenRequest(Boolean active) {}

    @PostMapping("/{id}/siren")
    public ResponseEntity<Map<String, Object>> triggerSiren(
            @PathVariable String id,
            @RequestBody(required = false) SirenRequest req
    ) {
        Camera cam = cameraRepository.findById(id).orElse(null);
        if (cam == null) return ResponseEntity.notFound().build();

        boolean active = req == null || req.active() == null || req.active();
        boolean ok = onvifPtzClient.triggerSiren(cam.getHost(), cam.getOnvifPort(), cam.getRtspPort(), cam.getPassword(), active);
        return ResponseEntity.ok(Map.of("success", ok, "action", "siren", "active", active));
    }
}
