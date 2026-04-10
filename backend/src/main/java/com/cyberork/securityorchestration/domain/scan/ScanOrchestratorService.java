package com.cyberork.securityorchestration.domain.scan;

import com.cyberork.securityorchestration.domain.asset.Asset;
import com.cyberork.securityorchestration.domain.asset.AssetRepository;
import com.cyberork.securityorchestration.integration.repository.RepositoryWorkspace;
import com.cyberork.securityorchestration.integration.repository.RepositoryWorkspaceService;
import com.cyberork.securityorchestration.integration.scanner.DockerScannerRuntime;
import com.cyberork.securityorchestration.integration.scanner.ScannerRuntimePaths;
import org.springframework.stereotype.Service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;

@Service
public class ScanOrchestratorService {

    private final AssetRepository assetRepository;
    private final ScanJobRepository scanJobRepository;
    private final RepositoryWorkspaceService repositoryWorkspaceService;
    private final ScannerRuntimePaths scannerRuntimePaths;
    private final ScanToolExecutionService scanToolExecutionService;

    public ScanOrchestratorService(
        AssetRepository assetRepository,
        ScanJobRepository scanJobRepository,
        RepositoryWorkspaceService repositoryWorkspaceService,
        ScannerRuntimePaths scannerRuntimePaths,
        ScanToolExecutionService scanToolExecutionService
    ) {
        this.assetRepository = assetRepository;
        this.scanJobRepository = scanJobRepository;
        this.repositoryWorkspaceService = repositoryWorkspaceService;
        this.scannerRuntimePaths = scannerRuntimePaths;
        this.scanToolExecutionService = scanToolExecutionService;
    }

    public void orchestrate(Long scanJobId) {
        ScanJob job = scanJobRepository.findById(scanJobId)
            .orElseThrow(() -> new IllegalArgumentException("Scan job not found: " + scanJobId));
        Asset asset = assetRepository.findByIdWithGitLabConnection(job.getAsset().getId())
            .orElseThrow(() -> new IllegalArgumentException("Asset not found for job: " + scanJobId));

        job.setStatus(ScanJobStatus.RUNNING);
        scanJobRepository.save(job);

        try {
            scannerRuntimePaths.ensureRuntimeRoots();
            RepositoryWorkspace workspace = repositoryWorkspaceService.prepareWorkspace(asset, job.getBranch());
            job.setCommitSha(workspace.commitSha());
            scanJobRepository.save(job);

            Path artifactDirectory = scannerRuntimePaths.jobArtifactRoot(job.getId());
            Files.createDirectories(artifactDirectory);

            for (ScanTool tool : job.getRequestedTools()) {
                scanToolExecutionService.execute(new ToolScanExecutionRequest(
                    job,
                    asset,
                    workspace,
                    artifactDirectory,
                    tool
                ));
            }

            job.setStatus(ScanJobStatus.COMPLETED);
            job.setSummary("Completed " + job.getRequestedTools().size() + " scans");
            asset.setLastCommitSha(workspace.commitSha());
            asset.setLastScannedAt(OffsetDateTime.now());
            assetRepository.save(asset);
        } catch (Exception exception) {
            job.setStatus(ScanJobStatus.FAILED);
            job.setSummary(exception.getMessage());
        }

        job.setFinishedAt(OffsetDateTime.now());
        scanJobRepository.save(job);
    }
}
