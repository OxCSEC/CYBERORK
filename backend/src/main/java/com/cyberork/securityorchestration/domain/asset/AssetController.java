package com.cyberork.securityorchestration.domain.asset;

import com.cyberork.securityorchestration.domain.integration.GitLabSyncService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/assets")
public class AssetController {

    private final AssetService assetService;
    private final GitLabSyncService gitLabSyncService;

    public AssetController(AssetService assetService, GitLabSyncService gitLabSyncService) {
        this.assetService = assetService;
        this.gitLabSyncService = gitLabSyncService;
    }

    @GetMapping
    public List<AssetResponse> getAssets() {
        return assetService.getAssets();
    }

    @PostMapping("/sync")
    public List<AssetResponse> syncAssets() {
        return gitLabSyncService.syncActiveConnectionAssets();
    }
}
