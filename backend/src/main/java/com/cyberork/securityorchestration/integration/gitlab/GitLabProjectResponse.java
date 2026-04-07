package com.cyberork.securityorchestration.integration.gitlab;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonIgnoreProperties(ignoreUnknown = true)
public record GitLabProjectResponse(
    Long id,
    String name,
    @JsonProperty("http_url_to_repo") String httpUrlToRepo,
    @JsonProperty("default_branch") String defaultBranch,
    GitLabNamespace namespace
) {
}

