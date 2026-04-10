package com.cyberork.securityorchestration.integration.gitlab;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonIgnoreProperties(ignoreUnknown = true)
public record GitLabProjectResponse(
    Long id,
    String name,
    String visibility,
    boolean archived,
    @JsonProperty("path_with_namespace") String pathWithNamespace,
    @JsonProperty("http_url_to_repo") String httpUrlToRepo,
    @JsonProperty("ssh_url_to_repo") String sshUrlToRepo,
    @JsonProperty("default_branch") String defaultBranch,
    GitLabNamespace namespace
) {
}
