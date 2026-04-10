package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.domain.scan.ScanTool;
import com.cyberork.securityorchestration.domain.scanner.ScannerPullPolicy;

import java.nio.file.Path;
import java.util.List;

public record ScannerExecutionPlan(
    ScanTool tool,
    String image,
    String imageVersion,
    ScannerPullPolicy pullPolicy,
    List<String> command,
    Path reportFile,
    String reportFormat,
    Integer timeoutSeconds
) {
}
