package com.cyberork.securityorchestration.domain.scan;

import java.time.OffsetDateTime;

public record ScanResultResponse(
    Long id,
    Long scanJobId,
    Long assetId,
    ScanTool tool,
    ScanStatus status,
    Integer findingsCount,
    String summary,
    String artifactPath,
    String reportFormat,
    String scannerImage,
    String scannerVersion,
    NormalizationStatus normalizationStatus,
    String normalizationError,
    OffsetDateTime startedAt,
    OffsetDateTime finishedAt
) {

    public static ScanResultResponse from(ScanResult result) {
        return new ScanResultResponse(
            result.getId(),
            result.getScanJob() != null ? result.getScanJob().getId() : null,
            result.getAsset().getId(),
            result.getTool(),
            result.getStatus(),
            result.getFindingsCount(),
            result.getSummary(),
            result.getArtifactPath(),
            result.getReportFormat(),
            result.getScannerImage(),
            result.getScannerVersion(),
            result.getNormalizationStatus(),
            result.getNormalizationError(),
            result.getStartedAt(),
            result.getFinishedAt()
        );
    }
}
