package com.cyberork.securityorchestration.domain.integration;

public record GitLabConnectionTestResponse(
    boolean success,
    int projectCount,
    String message
) {
}
