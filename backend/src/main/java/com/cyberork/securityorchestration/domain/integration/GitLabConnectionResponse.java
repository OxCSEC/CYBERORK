package com.cyberork.securityorchestration.domain.integration;

import java.time.OffsetDateTime;

public record GitLabConnectionResponse(
    Long id,
    String name,
    String baseUrl,
    String groupPath,
    boolean enabled,
    OffsetDateTime lastSyncAt,
    String lastSyncStatus,
    String lastSyncMessage,
    String maskedToken
) {

    public static GitLabConnectionResponse from(GitLabConnection connection, String maskedToken) {
        return new GitLabConnectionResponse(
            connection.getId(),
            connection.getName(),
            connection.getBaseUrl(),
            connection.getGroupPath(),
            connection.isEnabled(),
            connection.getLastSyncAt(),
            connection.getLastSyncStatus(),
            connection.getLastSyncMessage(),
            maskedToken
        );
    }
}
