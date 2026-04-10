package com.cyberork.securityorchestration.domain.scan;

public record ScanJobProgressResponse(
    int totalTools,
    long pendingTools,
    long runningTools,
    long completedTools,
    long failedTools
) {
}
