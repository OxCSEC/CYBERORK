package com.cyberork.securityorchestration.domain.asset;

import com.cyberork.securityorchestration.integration.gitlab.GitLabProject;
import com.cyberork.securityorchestration.integration.gitlab.GitLabService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
public class AssetService {

    private final AssetRepository assetRepository;
    private final GitLabService gitLabService;

    public AssetService(AssetRepository assetRepository, GitLabService gitLabService) {
        this.assetRepository = assetRepository;
        this.gitLabService = gitLabService;
    }

    @Transactional(readOnly = true)
    public List<AssetResponse> getAssets() {
        return assetRepository.findAll()
            .stream()
            .map(AssetResponse::from)
            .toList();
    }

    @Transactional
    public List<AssetResponse> syncFromGitLab() {
        List<GitLabProject> projects = gitLabService.fetchProjects();

        for (GitLabProject project : projects) {
            Asset asset = assetRepository.findByExternalId(project.id())
                .orElseGet(Asset::new);
            asset.setExternalId(project.id());
            asset.setName(project.name());
            asset.setNamespace(project.namespace());
            asset.setRepositoryUrl(project.httpUrlToRepo());
            asset.setDefaultBranch(project.defaultBranch());
            asset.setType(AssetType.REPOSITORY);
            asset.setLastSyncedAt(OffsetDateTime.now());
            assetRepository.save(asset);
        }

        return getAssets();
    }
}

