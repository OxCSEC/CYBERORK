package com.cyberork.securityorchestration.domain.scan;

import java.time.OffsetDateTime;

public record ScanResultResponse(
    Long id,
    Long assetId,
    ScanTool tool,
    ScanStatus status,
    Integer findingsCount,
    String summary,
    OffsetDateTime startedAt,
    OffsetDateTime finishedAt
) {

    public static ScanResultResponse from(ScanResult result) {
        return new ScanResultResponse(
            result.getId(),
            result.getAsset().getId(),
            result.getTool(),
            result.getStatus(),
            result.getFindingsCount(),
            result.getSummary(),
            result.getStartedAt(),
            result.getFinishedAt()
        );
    }
}

