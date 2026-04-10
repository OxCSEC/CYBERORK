package com.cyberork.securityorchestration.domain.scan;

public record ScanJobArtifactResponse(
    Long scanResultId,
    ScanTool tool,
    String artifactPath,
    String reportFormat,
    String scannerImage,
    String scannerVersion
) {

    public static ScanJobArtifactResponse from(ScanResult result) {
        return new ScanJobArtifactResponse(
            result.getId(),
            result.getTool(),
            result.getArtifactPath(),
            result.getReportFormat(),
            result.getScannerImage(),
            result.getScannerVersion()
        );
    }
}
