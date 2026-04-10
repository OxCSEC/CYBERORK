package com.cyberork.securityorchestration.domain.finding;

import com.cyberork.securityorchestration.domain.scan.ScanTool;

public record FindingResponse(
    Long id,
    Long assetId,
    String assetName,
    ScanTool scanner,
    String category,
    String ruleId,
    String severity,
    String title,
    String filePath,
    Integer lineStart,
    String packageName,
    String packageVersion,
    String cve,
    String status
) {

    public static FindingResponse from(Finding finding) {
        return new FindingResponse(
            finding.getId(),
            finding.getAsset() != null ? finding.getAsset().getId() : null,
            finding.getAsset() != null ? finding.getAsset().getName() : null,
            finding.getScanner(),
            finding.getCategory(),
            finding.getRuleId(),
            finding.getSeverity(),
            finding.getTitle(),
            finding.getFilePath(),
            finding.getLineStart(),
            finding.getPackageName(),
            finding.getPackageVersion(),
            finding.getCve(),
            finding.getStatus()
        );
    }
}
