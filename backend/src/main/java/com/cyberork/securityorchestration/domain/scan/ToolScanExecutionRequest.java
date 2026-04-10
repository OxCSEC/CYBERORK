package com.cyberork.securityorchestration.domain.scan;

import com.cyberork.securityorchestration.domain.asset.Asset;
import com.cyberork.securityorchestration.integration.repository.RepositoryWorkspace;

import java.nio.file.Path;

public record ToolScanExecutionRequest(
    ScanJob scanJob,
    Asset asset,
    RepositoryWorkspace workspace,
    Path artifactDirectory,
    ScanTool tool
) {
}
