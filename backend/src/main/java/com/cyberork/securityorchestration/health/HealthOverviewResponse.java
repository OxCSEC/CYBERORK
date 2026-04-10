package com.cyberork.securityorchestration.health;

import java.util.List;

public record HealthOverviewResponse(
    List<HealthServiceResponse> services,
    List<HealthMetricResponse> metrics
) {
}
