package com.sentrya.web;

import com.sentrya.domain.Recording;
import com.sentrya.domain.RecordingRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/recordings")
@CrossOrigin(origins = "*")
public class RecordingController {

    private final RecordingRepository recordingRepository;

    public RecordingController(RecordingRepository recordingRepository) {
        this.recordingRepository = recordingRepository;
    }

    @GetMapping
    public List<Recording> getRecordings(@RequestParam(defaultValue = "okam-3038-default") String cameraId) {
        return recordingRepository.findByCameraIdOrderByStartTimeDesc(cameraId);
    }
}
