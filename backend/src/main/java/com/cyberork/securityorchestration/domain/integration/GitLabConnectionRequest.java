package com.cyberork.securityorchestration.domain.integration;

import jakarta.validation.constraints.NotBlank;

public record GitLabConnectionRequest(
    @NotBlank String name,
    @NotBlank String baseUrl,
    @NotBlank String token,
    String groupPath,
    Boolean enabled
) {
}
