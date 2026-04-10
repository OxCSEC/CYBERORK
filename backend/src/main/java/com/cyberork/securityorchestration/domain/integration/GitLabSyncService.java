package com.cyberork.securityorchestration.domain.integration;

import com.cyberork.securityorchestration.domain.asset.Asset;
import com.cyberork.securityorchestration.domain.asset.AssetRepository;
import com.cyberork.securityorchestration.domain.asset.AssetResponse;
import com.cyberork.securityorchestration.domain.asset.AssetType;
import com.cyberork.securityorchestration.integration.gitlab.GitLabProject;
import com.cyberork.securityorchestration.integration.gitlab.GitLabService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
public class GitLabSyncService {

    private final AssetRepository assetRepository;
    private final GitLabService gitLabService;
    private final GitLabConnectionService gitLabConnectionService;

    public GitLabSyncService(
        AssetRepository assetRepository,
        GitLabService gitLabService,
        GitLabConnectionService gitLabConnectionService
    ) {
        this.assetRepository = assetRepository;
        this.gitLabService = gitLabService;
        this.gitLabConnectionService = gitLabConnectionService;
    }

    @Transactional
    public List<AssetResponse> syncActiveConnectionAssets() {
        GitLabConnection connection = gitLabConnectionService.getActiveConnection();
        return syncConnectionAssets(connection);
    }

    @Transactional
    public List<AssetResponse> syncConnectionAssets(GitLabConnection connection) {
        try {
            List<GitLabProject> projects = gitLabService.fetchProjects(
                connection.getBaseUrl(),
                gitLabConnectionService.decryptToken(connection),
                connection.getGroupPath()
            );

            OffsetDateTime syncedAt = OffsetDateTime.now();
            for (GitLabProject project : projects) {
                Asset asset = assetRepository.findByGitLabConnectionIdAndExternalId(connection.getId(), project.id())
                    .orElseGet(Asset::new);
                applyProjectInventory(asset, connection, project, syncedAt);
                assetRepository.save(asset);
            }

            gitLabConnectionService.markSyncResult(connection, "SUCCESS", "Synchronized " + projects.size() + " projects");
            return assetRepository.findAll()
                .stream()
                .map(AssetResponse::from)
                .toList();
        } catch (RuntimeException exception) {
            gitLabConnectionService.markSyncResult(connection, "FAILED", exception.getMessage());
            throw exception;
        }
    }

    private void applyProjectInventory(
        Asset asset,
        GitLabConnection connection,
        GitLabProject project,
        OffsetDateTime syncedAt
    ) {
        asset.setGitLabConnection(connection);
        asset.setExternalId(project.id());
        asset.setName(project.name());
        asset.setNamespace(project.namespace());
        asset.setPathWithNamespace(project.pathWithNamespace());
        asset.setRepositoryUrl(project.httpUrlToRepo());
        asset.setSshUrl(project.sshUrlToRepo());
        asset.setDefaultBranch(project.defaultBranch());
        asset.setVisibility(project.visibility());
        asset.setArchived(project.archived());
        asset.setType(AssetType.REPOSITORY);
        asset.setLastSyncedAt(syncedAt);
    }
}
