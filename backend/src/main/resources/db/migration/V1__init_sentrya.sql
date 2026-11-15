-- SENTRYA Database Schema V1

CREATE TABLE IF NOT EXISTS cameras (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    model VARCHAR(64) DEFAULT 'OKAM 3038 / Xiaomi Compatible',
    serial_number VARCHAR(64),
    host VARCHAR(64) NOT NULL,
    rtsp_port INT NOT NULL DEFAULT 10554,
    onvif_port INT NOT NULL DEFAULT 10080,
    main_stream_path VARCHAR(128) DEFAULT '/tcp/av0_0',
    sub_stream_path VARCHAR(128) DEFAULT '/tcp/av0_1',
    ptz_supported BOOLEAN DEFAULT TRUE,
    is_online BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recordings (
    id VARCHAR(64) PRIMARY KEY,
    camera_id VARCHAR(64) REFERENCES cameras(id) ON DELETE CASCADE,
    file_path VARCHAR(512) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    duration_seconds INT NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    action VARCHAR(64) NOT NULL,
    details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed physical camera verified in Phase 0
INSERT INTO cameras (id, name, model, serial_number, host, rtsp_port, onvif_port, main_stream_path, sub_stream_path, ptz_supported, is_online)
VALUES ('okam-3038-default', 'Living Room PTZ', 'OKAM 3038 (VSTARCAM OEM)', 'VE1835503ZFUK', '192.168.1.113', 10554, 10080, '/tcp/av0_0', '/tcp/av0_1', TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;
