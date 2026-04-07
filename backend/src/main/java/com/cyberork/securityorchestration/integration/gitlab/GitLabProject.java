package com.cyberork.securityorchestration.integration.gitlab;

public record GitLabProject(
    Long id,
    String name,
    String namespace,
    String httpUrlToRepo,
    String defaultBranch
) {

    public static GitLabProject from(GitLabProjectResponse response) {
        String namespace = response.namespace() != null ? response.namespace().fullPath() : "unknown";
        return new GitLabProject(
            response.id(),
            response.name(),
            namespace,
            response.httpUrlToRepo(),
            response.defaultBranch() != null ? response.defaultBranch() : "main"
        );
    }
}

