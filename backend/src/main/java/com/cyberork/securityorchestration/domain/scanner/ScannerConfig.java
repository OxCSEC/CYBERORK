package com.cyberork.securityorchestration.domain.scanner;

import com.cyberork.securityorchestration.domain.scan.ScanTool;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.OffsetDateTime;

@Entity
@Table(name = "scanner_configs")
public class ScannerConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, unique = true)
    private ScanTool tool;

    @Column(name = "display_name", nullable = false)
    private String displayName;

    @Column(name = "image_repository", nullable = false)
    private String imageRepository;

    @Column(name = "image_tag", nullable = false)
    private String imageTag;

    @Enumerated(EnumType.STRING)
    @Column(name = "pull_policy", nullable = false)
    private ScannerPullPolicy pullPolicy;

    @Column(nullable = false)
    private boolean enabled = true;

    @Column(name = "timeout_seconds", nullable = false)
    private Integer timeoutSeconds = 900;

    @Column(name = "report_format", nullable = false)
    private String reportFormat;

    @Column(name = "default_arguments", columnDefinition = "TEXT")
    private String defaultArguments;

    @Column(name = "last_pulled_at")
    private OffsetDateTime lastPulledAt;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = OffsetDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public ScanTool getTool() {
        return tool;
    }

    public void setTool(ScanTool tool) {
        this.tool = tool;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public String getImageRepository() {
        return imageRepository;
    }

    public void setImageRepository(String imageRepository) {
        this.imageRepository = imageRepository;
    }

    public String getImageTag() {
        return imageTag;
    }

    public void setImageTag(String imageTag) {
        this.imageTag = imageTag;
    }

    public ScannerPullPolicy getPullPolicy() {
        return pullPolicy;
    }

    public void setPullPolicy(ScannerPullPolicy pullPolicy) {
        this.pullPolicy = pullPolicy;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public Integer getTimeoutSeconds() {
        return timeoutSeconds;
    }

    public void setTimeoutSeconds(Integer timeoutSeconds) {
        this.timeoutSeconds = timeoutSeconds;
    }

    public String getReportFormat() {
        return reportFormat;
    }

    public void setReportFormat(String reportFormat) {
        this.reportFormat = reportFormat;
    }

    public String getDefaultArguments() {
        return defaultArguments;
    }

    public void setDefaultArguments(String defaultArguments) {
        this.defaultArguments = defaultArguments;
    }

    public OffsetDateTime getLastPulledAt() {
        return lastPulledAt;
    }

    public void setLastPulledAt(OffsetDateTime lastPulledAt) {
        this.lastPulledAt = lastPulledAt;
    }

    public String imageRef() {
        return imageRepository + ":" + imageTag;
    }
}
