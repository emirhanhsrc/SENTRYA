package com.sentrya.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "recordings")
public class Recording {

    @Id
    private String id;
    private String cameraId;
    private String filePath;
    private long fileSizeBytes;
    private int durationSeconds;
    private Instant startTime;
    private Instant endTime;
    private Instant createdAt = Instant.now();

    public Recording() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCameraId() { return cameraId; }
    public void setCameraId(String cameraId) { this.cameraId = cameraId; }
    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }
    public long getFileSizeBytes() { return fileSizeBytes; }
    public void setFileSizeBytes(long fileSizeBytes) { this.fileSizeBytes = fileSizeBytes; }
    public int getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(int durationSeconds) { this.durationSeconds = durationSeconds; }
    public Instant getStartTime() { return startTime; }
    public void setStartTime(Instant startTime) { this.startTime = startTime; }
    public Instant getEndTime() { return endTime; }
    public void setEndTime(Instant endTime) { this.endTime = endTime; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
