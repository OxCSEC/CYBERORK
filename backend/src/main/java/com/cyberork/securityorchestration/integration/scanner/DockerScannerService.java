package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.config.DockerProperties;
import com.cyberork.securityorchestration.domain.asset.Asset;
import com.cyberork.securityorchestration.domain.scan.ScanExecutionRequest;
import com.cyberork.securityorchestration.domain.scan.ScanResult;
import com.cyberork.securityorchestration.domain.scan.ScanResultRepository;
import com.cyberork.securityorchestration.domain.scan.ScanStatus;
import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.api.command.CreateContainerResponse;
import com.github.dockerjava.api.command.InspectImageResponse;
import com.github.dockerjava.api.model.Bind;
import com.github.dockerjava.api.model.HostConfig;
import com.github.dockerjava.api.model.PullResponseItem;
import com.github.dockerjava.api.model.StreamType;
import com.github.dockerjava.api.model.Volume;
import com.github.dockerjava.core.command.LogContainerResultCallback;
import com.github.dockerjava.core.command.PullImageResultCallback;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.List;

@Service
public class DockerScannerService implements ScannerService {

    private static final String CONTAINER_WORKSPACE = "/workspace";

    private final DockerClient dockerClient;
    private final DockerProperties dockerProperties;
    private final ScanResultRepository scanResultRepository;

    public DockerScannerService(
        DockerClient dockerClient,
        DockerProperties dockerProperties,
        ScanResultRepository scanResultRepository
    ) {
        this.dockerClient = dockerClient;
        this.dockerProperties = dockerProperties;
        this.scanResultRepository = scanResultRepository;
    }

    @Override
    @Transactional
    public ScanResult runScan(Asset asset, ScanExecutionRequest request) {
        ScanResult result = new ScanResult();
        result.setAsset(asset);
        result.setTool(request.tool());
        result.setStatus(ScanStatus.RUNNING);
        scanResultRepository.save(result);

        try {
            Path workspacePath = prepareWorkspace(asset);
            pullImageIfNeeded(request.image());
            String logs = runContainer(request.image(), request.arguments(), workspacePath);

            result.setStatus(ScanStatus.COMPLETED);
            result.setSummary("Scan finished successfully");
            result.setRawLog(logs);
            result.setFindingsCount(extractFindingsCount(logs));
        } catch (Exception exception) {
            result.setStatus(ScanStatus.FAILED);
            result.setSummary(exception.getMessage());
            result.setRawLog(exception.toString());
        }

        result.setFinishedAt(OffsetDateTime.now());
        return scanResultRepository.save(result);
    }

    private Path prepareWorkspace(Asset asset) throws IOException {
        Path workspaceRoot = Path.of(dockerProperties.getWorkspaceRoot());
        Path assetWorkspace = workspaceRoot.resolve("asset-" + asset.getId());
        Files.createDirectories(assetWorkspace);

        // In a real implementation, clone or refresh the repository here.
        // Example: git clone <repository_url> into assetWorkspace
        return assetWorkspace;
    }

    private void pullImageIfNeeded(String image) throws InterruptedException {
        InspectImageResponse inspected = null;
        try {
            inspected = dockerClient.inspectImageCmd(image).exec();
        } catch (RuntimeException ignored) {
            // pull when image is not available locally
        }

        if (inspected == null) {
            dockerClient.pullImageCmd(image)
                .exec(new PullImageResultCallback() {
                    @Override
                    public void onNext(PullResponseItem item) {
                        super.onNext(item);
                    }
                })
                .awaitCompletion();
        }
    }

    private String runContainer(String image, List<String> arguments, Path workspacePath)
        throws InterruptedException {

        CreateContainerResponse container = dockerClient.createContainerCmd(image)
            .withHostConfig(HostConfig.newHostConfig()
                .withBinds(new Bind(workspacePath.toAbsolutePath().toString(), new Volume(CONTAINER_WORKSPACE)))
                .withAutoRemove(true))
            .withWorkingDir(CONTAINER_WORKSPACE)
            .withCmd(arguments.toArray(String[]::new))
            .exec();

        dockerClient.startContainerCmd(container.getId()).exec();

        Integer exitCode = dockerClient.waitContainerCmd(container.getId())
            .start()
            .awaitStatusCode();

        StringBuilder logs = new StringBuilder();
        dockerClient.logContainerCmd(container.getId())
            .withStdOut(true)
            .withStdErr(true)
            .exec(new LogContainerResultCallback() {
                @Override
                public void onNext(com.github.dockerjava.api.model.Frame frame) {
                    if (frame != null && frame.getStreamType() != StreamType.RAW) {
                        logs.append(new String(frame.getPayload()));
                    }
                    super.onNext(frame);
                }
            })
            .awaitCompletion();

        if (exitCode != null && exitCode != 0) {
            throw new IllegalStateException("Scanner container failed with exit code " + exitCode);
        }

        return logs.toString();
    }

    private int extractFindingsCount(String logs) {
        if (logs == null || logs.isBlank()) {
            return 0;
        }

        return (int) logs.lines()
            .filter(line -> line.toLowerCase().contains("severity"))
            .count();
    }
}
