package com.cyberork.securityorchestration.domain.asset;

import java.time.OffsetDateTime;

public record AssetResponse(
    Long id,
    Long externalId,
    String name,
    String namespace,
    String repositoryUrl,
    String defaultBranch,
    AssetType type,
    OffsetDateTime lastSyncedAt
) {

    public static AssetResponse from(Asset asset) {
        return new AssetResponse(
            asset.getId(),
            asset.getExternalId(),
            asset.getName(),
            asset.getNamespace(),
            asset.getRepositoryUrl(),
            asset.getDefaultBranch(),
            asset.getType(),
            asset.getLastSyncedAt()
        );
    }
}

