package com.cyberork.securityorchestration.domain.scan;

import com.cyberork.securityorchestration.domain.asset.Asset;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.OffsetDateTime;

@Entity
@Table(name = "scan_results")
public class ScanResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "asset_id")
    private Asset asset;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scan_job_id")
    private ScanJob scanJob;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ScanTool tool;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ScanStatus status = ScanStatus.PENDING;

    @Column(name = "started_at", nullable = false)
    private OffsetDateTime startedAt;

    @Column(name = "finished_at")
    private OffsetDateTime finishedAt;

    @Column(name = "findings_count")
    private Integer findingsCount = 0;

    @Column(length = 1000)
    private String summary;

    @Lob
    @Column(name = "raw_log")
    private String rawLog;

    @Column(name = "artifact_path")
    private String artifactPath;

    @Column(name = "report_format")
    private String reportFormat;

    @Column(name = "scanner_image")
    private String scannerImage;

    @Column(name = "scanner_version")
    private String scannerVersion;

    @Enumerated(EnumType.STRING)
    @Column(name = "normalization_status", nullable = false)
    private NormalizationStatus normalizationStatus = NormalizationStatus.PENDING;

    @Column(name = "normalization_error", length = 2000)
    private String normalizationError;

    @PrePersist
    void onCreate() {
        this.startedAt = OffsetDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Asset getAsset() {
        return asset;
    }

    public void setAsset(Asset asset) {
        this.asset = asset;
    }

    public ScanJob getScanJob() {
        return scanJob;
    }

    public void setScanJob(ScanJob scanJob) {
        this.scanJob = scanJob;
    }

    public ScanTool getTool() {
        return tool;
    }

    public void setTool(ScanTool tool) {
        this.tool = tool;
    }

    public ScanStatus getStatus() {
        return status;
    }

    public void setStatus(ScanStatus status) {
        this.status = status;
    }

    public OffsetDateTime getStartedAt() {
        return startedAt;
    }

    public OffsetDateTime getFinishedAt() {
        return finishedAt;
    }

    public void setFinishedAt(OffsetDateTime finishedAt) {
        this.finishedAt = finishedAt;
    }

    public Integer getFindingsCount() {
        return findingsCount;
    }

    public void setFindingsCount(Integer findingsCount) {
        this.findingsCount = findingsCount;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getRawLog() {
        return rawLog;
    }

    public void setRawLog(String rawLog) {
        this.rawLog = rawLog;
    }

    public String getArtifactPath() {
        return artifactPath;
    }

    public void setArtifactPath(String artifactPath) {
        this.artifactPath = artifactPath;
    }

    public String getReportFormat() {
        return reportFormat;
    }

    public void setReportFormat(String reportFormat) {
        this.reportFormat = reportFormat;
    }

    public String getScannerImage() {
        return scannerImage;
    }

    public void setScannerImage(String scannerImage) {
        this.scannerImage = scannerImage;
    }

    public String getScannerVersion() {
        return scannerVersion;
    }

    public void setScannerVersion(String scannerVersion) {
        this.scannerVersion = scannerVersion;
    }

    public NormalizationStatus getNormalizationStatus() {
        return normalizationStatus;
    }

    public void setNormalizationStatus(NormalizationStatus normalizationStatus) {
        this.normalizationStatus = normalizationStatus;
    }

    public String getNormalizationError() {
        return normalizationError;
    }

    public void setNormalizationError(String normalizationError) {
        this.normalizationError = normalizationError;
    }
}
