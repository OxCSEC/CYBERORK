package com.cyberork.securityorchestration.integration.gitlab;

public record GitLabProject(
    Long id,
    String name,
    String namespace,
    String pathWithNamespace,
    String httpUrlToRepo,
    String sshUrlToRepo,
    String defaultBranch,
    String visibility,
    boolean archived
) {

    public static GitLabProject from(GitLabProjectResponse response) {
        String namespace = response.namespace() != null ? response.namespace().fullPath() : "unknown";
        return new GitLabProject(
            response.id(),
            response.name(),
            namespace,
            response.pathWithNamespace(),
            response.httpUrlToRepo(),
            response.sshUrlToRepo(),
            response.defaultBranch() != null ? response.defaultBranch() : "main",
            response.visibility(),
            response.archived()
        );
    }
}
