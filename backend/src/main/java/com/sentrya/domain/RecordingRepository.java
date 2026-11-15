package com.sentrya.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecordingRepository extends JpaRepository<Recording, String> {
    List<Recording> findByCameraIdOrderByStartTimeDesc(String cameraId);
}
