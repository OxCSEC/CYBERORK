package com.cyberork.securityorchestration.integration.gitlab;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record GitLabNamespace(String fullPath) {
}

