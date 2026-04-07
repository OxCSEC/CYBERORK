package com.cyberork.securityorchestration.domain.asset;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/assets")
public class AssetController {

    private final AssetService assetService;

    public AssetController(AssetService assetService) {
        this.assetService = assetService;
    }

    @GetMapping
    public List<AssetResponse> getAssets() {
        return assetService.getAssets();
    }

    @PostMapping("/sync")
    public List<AssetResponse> syncAssets() {
        return assetService.syncFromGitLab();
    }
}

