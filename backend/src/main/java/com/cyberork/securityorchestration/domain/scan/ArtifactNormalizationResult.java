package com.cyberork.securityorchestration.domain.scan;

public record ArtifactNormalizationResult(
    int normalizedCount,
    NormalizationStatus status,
    String error
) {
}
