package com.cyberork.securityorchestration.domain.scan;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record StartScanJobRequest(
    @NotNull Long assetId,
    String branch,
    @NotEmpty List<ScanTool> tools,
    String requestedByUserId
) {
}
