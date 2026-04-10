package com.cyberork.securityorchestration.domain.asset;

import java.time.OffsetDateTime;

public record AssetResponse(
    Long id,
    Long gitLabConnectionId,
    Long externalId,
    String name,
    String namespace,
    String pathWithNamespace,
    String repositoryUrl,
    String sshUrl,
    String defaultBranch,
    String visibility,
    boolean archived,
    String lastCommitSha,
    AssetType type,
    OffsetDateTime lastSyncedAt,
    OffsetDateTime lastScannedAt
) {

    public static AssetResponse from(Asset asset) {
        return new AssetResponse(
            asset.getId(),
            asset.getGitLabConnection() != null ? asset.getGitLabConnection().getId() : null,
            asset.getExternalId(),
            asset.getName(),
            asset.getNamespace(),
            asset.getPathWithNamespace(),
            asset.getRepositoryUrl(),
            asset.getSshUrl(),
            asset.getDefaultBranch(),
            asset.getVisibility(),
            asset.isArchived(),
            asset.getLastCommitSha(),
            asset.getType(),
            asset.getLastSyncedAt(),
            asset.getLastScannedAt()
        );
    }
}
