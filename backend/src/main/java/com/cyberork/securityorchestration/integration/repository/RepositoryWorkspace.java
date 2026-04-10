package com.cyberork.securityorchestration.integration.repository;

import java.nio.file.Path;

public record RepositoryWorkspace(
    Path workspacePath,
    String branch,
    String commitSha
) {
}
