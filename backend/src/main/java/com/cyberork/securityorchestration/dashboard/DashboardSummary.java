package com.cyberork.securityorchestration.dashboard;

public record DashboardSummary(
    long totalAssets,
    long totalScans,
    long runningScans,
    long failedScans
) {
}

