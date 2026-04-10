package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.config.DockerProperties;
import com.cyberork.securityorchestration.domain.scan.ScanTool;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;

@Component
public class ScannerRuntimePaths {

    private final DockerProperties dockerProperties;

    public ScannerRuntimePaths(DockerProperties dockerProperties) {
        this.dockerProperties = dockerProperties;
    }

    public void ensureRuntimeRoots() throws IOException {
        Files.createDirectories(workspaceRoot());
        Files.createDirectories(artifactRoot());
        Files.createDirectories(cacheRoot());
        Files.createDirectories(tmpRoot());
    }

    public Path workspaceRoot() {
        return Path.of(dockerProperties.getWorkspaceRoot());
    }

    public Path artifactRoot() {
        return Path.of(dockerProperties.getArtifactRoot());
    }

    public Path cacheRoot() {
        return Path.of(dockerProperties.getCacheRoot());
    }

    public Path tmpRoot() {
        return Path.of(dockerProperties.getTmpRoot());
    }

    public Path assetWorkspaceRoot(Long assetId) {
        return workspaceRoot().resolve("asset-" + assetId);
    }

    public Path assetRepositoryPath(Long assetId) {
        return assetWorkspaceRoot(assetId).resolve("repo");
    }

    public Path jobArtifactRoot(Long jobId) {
        return artifactRoot().resolve("job-" + jobId);
    }

    public Path toolArtifactDirectory(Long jobId, ScanTool tool) {
        return jobArtifactRoot(jobId).resolve(toolSegment(tool));
    }

    public Path toolCacheDirectory(ScanTool tool) {
        return cacheRoot().resolve(toolSegment(tool));
    }

    public Path toolTempDirectory(Long jobId, ScanTool tool) {
        return tmpRoot().resolve("job-" + jobId).resolve(toolSegment(tool));
    }

    private String toolSegment(ScanTool tool) {
        return tool.name().toLowerCase(Locale.ROOT);
    }
}
