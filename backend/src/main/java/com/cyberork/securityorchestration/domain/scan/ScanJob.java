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
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "scan_jobs")
public class ScanJob {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "asset_id")
    private Asset asset;

    @Column(nullable = false)
    private String branch;

    @Column(name = "commit_sha")
    private String commitSha;

    @Column(name = "requested_tools", nullable = false)
    private String requestedTools;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ScanJobStatus status = ScanJobStatus.PENDING;

    @Column(length = 1000)
    private String summary;

    @Column(name = "requested_by")
    private String requestedBy;

    @Column(name = "started_at", nullable = false)
    private OffsetDateTime startedAt;

    @Column(name = "finished_at")
    private OffsetDateTime finishedAt;

    @PrePersist
    void onCreate() {
        startedAt = OffsetDateTime.now();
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

    public String getBranch() {
        return branch;
    }

    public void setBranch(String branch) {
        this.branch = branch;
    }

    public String getCommitSha() {
        return commitSha;
    }

    public void setCommitSha(String commitSha) {
        this.commitSha = commitSha;
    }

    public List<ScanTool> getRequestedTools() {
        return Arrays.stream(requestedTools.split(","))
            .map(String::trim)
            .filter(value -> !value.isBlank())
            .map(ScanTool::valueOf)
            .toList();
    }

    public void setRequestedTools(List<ScanTool> tools) {
        this.requestedTools = tools.stream().map(Enum::name).distinct().sorted().reduce((left, right) -> left + "," + right).orElse("");
    }

    public ScanJobStatus getStatus() {
        return status;
    }

    public void setStatus(ScanJobStatus status) {
        this.status = status;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getRequestedBy() {
        return requestedBy;
    }

    public void setRequestedBy(String requestedBy) {
        this.requestedBy = requestedBy;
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
}
