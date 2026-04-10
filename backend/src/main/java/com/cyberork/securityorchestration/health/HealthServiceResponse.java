package com.cyberork.securityorchestration.health;

public record HealthServiceResponse(
    String name,
    String status,
    String detail,
    String tone
) {
}
