package com.cyberork.securityorchestration.domain.scan;

import com.cyberork.securityorchestration.domain.finding.FindingResponse;
import com.cyberork.securityorchestration.domain.sbom.SbomDocumentResponse;

import java.time.OffsetDateTime;
import java.util.List;

public record ScanJobDetailResponse(
    Long id,
    Long assetId,
    String assetName,
    String branch,
    String commitSha,
    List<ScanTool> tools,
    ScanJobStatus status,
    String summary,
    String requestedBy,
    ScanJobProgressResponse progress,
    List<ScanResultResponse> results,
    List<FindingResponse> findings,
    List<SbomDocumentResponse> sbomDocuments,
    List<ScanJobArtifactResponse> artifacts,
    OffsetDateTime startedAt,
    OffsetDateTime finishedAt
) {
}
