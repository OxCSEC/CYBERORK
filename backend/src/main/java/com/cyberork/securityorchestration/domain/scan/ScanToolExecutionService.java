package com.cyberork.securityorchestration.domain.scan;

import com.cyberork.securityorchestration.domain.scanner.ScannerConfig;
import com.cyberork.securityorchestration.domain.scanner.ScannerConfigService;
import com.cyberork.securityorchestration.integration.scanner.DockerScannerRuntime;
import com.cyberork.securityorchestration.integration.scanner.ScannerExecutionPlan;
import com.cyberork.securityorchestration.integration.scanner.ScannerRuntimePaths;
import com.cyberork.securityorchestration.integration.scanner.ToolExecutionResult;
import com.cyberork.securityorchestration.integration.scanner.ToolScannerAdapter;
import org.springframework.stereotype.Service;

import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.List;

@Service
public class ScanToolExecutionService {

    private final ScanResultRepository scanResultRepository;
    private final DockerScannerRuntime dockerScannerRuntime;
    private final ArtifactNormalizationService artifactNormalizationService;
    private final ScannerConfigService scannerConfigService;
    private final ScannerRuntimePaths scannerRuntimePaths;
    private final List<ToolScannerAdapter> adapters;

    public ScanToolExecutionService(
        ScanResultRepository scanResultRepository,
        DockerScannerRuntime dockerScannerRuntime,
        ArtifactNormalizationService artifactNormalizationService,
        ScannerConfigService scannerConfigService,
        ScannerRuntimePaths scannerRuntimePaths,
        List<ToolScannerAdapter> adapters
    ) {
        this.scanResultRepository = scanResultRepository;
        this.dockerScannerRuntime = dockerScannerRuntime;
        this.artifactNormalizationService = artifactNormalizationService;
        this.scannerConfigService = scannerConfigService;
        this.scannerRuntimePaths = scannerRuntimePaths;
        this.adapters = adapters;
    }

    public void execute(ToolScanExecutionRequest request) throws Exception {
        ToolScannerAdapter adapter = adapters.stream()
            .filter(candidate -> candidate.supports(request.tool()))
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("No scanner adapter configured for " + request.tool()));
        ScannerConfig scannerConfig = scannerConfigService.getActiveConfig(request.tool());

        ScanResult result = createRunningResult(request);

        try {
            Path artifactDirectory = scannerRuntimePaths.toolArtifactDirectory(request.scanJob().getId(), request.tool());
            Path tempDirectory = scannerRuntimePaths.toolTempDirectory(request.scanJob().getId(), request.tool());
            ScannerExecutionPlan plan = adapter.createPlan(scannerConfig, request.workspace().workspacePath(), artifactDirectory);
            ToolExecutionResult executionResult = dockerScannerRuntime.execute(
                scannerConfig,
                plan,
                request.workspace().workspacePath(),
                artifactDirectory,
                tempDirectory
            );
            applyExecutionResult(result, executionResult);

            ArtifactNormalizationResult normalizationResult = artifactNormalizationService.normalize(new ArtifactNormalizationRequest(result));
            result.setFindingsCount(normalizationResult.normalizedCount());
            result.setNormalizationStatus(normalizationResult.status());
            result.setNormalizationError(normalizationResult.error());
            result.setStatus(ScanStatus.COMPLETED);
            result.setSummary(request.tool() + " scan finished successfully");
        } catch (Exception exception) {
            result.setStatus(ScanStatus.FAILED);
            result.setSummary(exception.getMessage());
            result.setRawLog(exception.toString());
            if (result.getNormalizationStatus() == NormalizationStatus.PENDING) {
                result.setNormalizationStatus(NormalizationStatus.FAILED);
                result.setNormalizationError(exception.getMessage());
            }
            throw exception;
        } finally {
            result.setFinishedAt(OffsetDateTime.now());
            scanResultRepository.save(result);
        }
    }

    private ScanResult createRunningResult(ToolScanExecutionRequest request) {
        ScanResult result = new ScanResult();
        result.setAsset(request.asset());
        result.setScanJob(request.scanJob());
        result.setTool(request.tool());
        result.setStatus(ScanStatus.RUNNING);
        result.setNormalizationStatus(NormalizationStatus.PENDING);
        return scanResultRepository.save(result);
    }

    private void applyExecutionResult(ScanResult result, ToolExecutionResult executionResult) {
        result.setArtifactPath(executionResult.reportFile().toString());
        result.setReportFormat(executionResult.reportFormat());
        result.setScannerImage(executionResult.image());
        result.setScannerVersion(executionResult.imageVersion());
        result.setRawLog(executionResult.logOutput());
    }
}
