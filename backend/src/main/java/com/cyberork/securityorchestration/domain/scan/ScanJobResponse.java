package com.cyberork.securityorchestration.domain.scan;

import java.time.OffsetDateTime;
import java.util.List;

public record ScanJobResponse(
    Long id,
    Long assetId,
    String assetName,
    String branch,
    String commitSha,
    List<ScanTool> tools,
    ScanJobStatus status,
    String summary,
    String requestedBy,
    OffsetDateTime startedAt,
    OffsetDateTime finishedAt
) {

    public static ScanJobResponse from(ScanJob job) {
        return new ScanJobResponse(
            job.getId(),
            job.getAsset().getId(),
            job.getAsset().getName(),
            job.getBranch(),
            job.getCommitSha(),
            job.getRequestedTools(),
            job.getStatus(),
            job.getSummary(),
            job.getRequestedBy(),
            job.getStartedAt(),
            job.getFinishedAt()
        );
    }
}
