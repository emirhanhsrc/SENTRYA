package com.sentrya.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "cameras")
public class Camera {

    @Id
    private String id;
    private String name;
    private String model;
    private String serialNumber;
    private String host;
    private int rtspPort = 10554;
    private int onvifPort = 10080;
    private String mainStreamPath = "/tcp/av0_0";
    private String subStreamPath = "/tcp/av0_1";
    private String username = "admin";
    private String password = "888888";
    private boolean ptzSupported = true;
    private boolean isOnline = true;
    private Instant createdAt = Instant.now();

    public Camera() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    public String getSerialNumber() { return serialNumber; }
    public void setSerialNumber(String serialNumber) { this.serialNumber = serialNumber; }
    public String getHost() { return host; }
    public void setHost(String host) { this.host = host; }
    public int getRtspPort() { return rtspPort; }
    public void setRtspPort(int rtspPort) { this.rtspPort = rtspPort; }
    public int getOnvifPort() { return onvifPort; }
    public void setOnvifPort(int onvifPort) { this.onvifPort = onvifPort; }
    public String getMainStreamPath() { return mainStreamPath; }
    public void setMainStreamPath(String mainStreamPath) { this.mainStreamPath = mainStreamPath; }
    public String getSubStreamPath() { return subStreamPath; }
    public void setSubStreamPath(String subStreamPath) { this.subStreamPath = subStreamPath; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public boolean isPtzSupported() { return ptzSupported; }
    public void setPtzSupported(boolean ptzSupported) { this.ptzSupported = ptzSupported; }
    public boolean isOnline() { return isOnline; }
    public void setOnline(boolean online) { isOnline = online; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
