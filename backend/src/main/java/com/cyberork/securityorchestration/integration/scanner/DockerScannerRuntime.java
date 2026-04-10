package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.domain.scanner.ScannerConfig;
import com.cyberork.securityorchestration.domain.scanner.ScannerConfigService;
import com.cyberork.securityorchestration.domain.scanner.ScannerPullPolicy;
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
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
public class DockerScannerRuntime {

    private static final String CONTAINER_WORKSPACE = "/workspace";
    private static final String CONTAINER_OUTPUT = "/output";
    private static final String CONTAINER_TRIVY_CACHE = "/root/.cache/trivy";
    private static final String CONTAINER_SEMGREP_CACHE = "/root/.cache/semgrep";
    private static final String CONTAINER_TMP = "/tmp/scanner";

    private final DockerClient dockerClient;
    private final ScannerRuntimePaths scannerRuntimePaths;
    private final ScannerConfigService scannerConfigService;

    public DockerScannerRuntime(
        DockerClient dockerClient,
        ScannerRuntimePaths scannerRuntimePaths,
        ScannerConfigService scannerConfigService
    ) {
        this.dockerClient = dockerClient;
        this.scannerRuntimePaths = scannerRuntimePaths;
        this.scannerConfigService = scannerConfigService;
    }

    public ToolExecutionResult execute(
        ScannerConfig scannerConfig,
        ScannerExecutionPlan plan,
        Path workspacePath,
        Path outputDirectory,
        Path tempDirectory
    )
        throws InterruptedException, IOException {

        scannerRuntimePaths.ensureRuntimeRoots();
        Files.createDirectories(outputDirectory);
        Files.createDirectories(tempDirectory);
        pullImageIfNeeded(scannerConfig, plan.image(), plan.pullPolicy());

        CreateContainerResponse container = dockerClient.createContainerCmd(plan.image())
            .withHostConfig(HostConfig.newHostConfig()
                .withBinds(buildBinds(plan, workspacePath, outputDirectory, tempDirectory)))
            .withWorkingDir(CONTAINER_WORKSPACE)
            .withEnv("TMPDIR=" + CONTAINER_TMP)
            .withCmd(plan.command().toArray(String[]::new))
            .exec();

        try {
            dockerClient.startContainerCmd(container.getId()).exec();
            Integer exitCode = dockerClient.waitContainerCmd(container.getId()).start().awaitStatusCode();

            StringBuilder logs = new StringBuilder();
            dockerClient.logContainerCmd(container.getId())
                .withStdOut(true)
                .withStdErr(true)
                .exec(new LogContainerResultCallback() {
                    @Override
                    public void onNext(com.github.dockerjava.api.model.Frame frame) {
                        if (frame != null && frame.getStreamType() != StreamType.RAW) {
                            logs.append(new String(frame.getPayload(), StandardCharsets.UTF_8));
                        }
                        super.onNext(frame);
                    }
                })
                .awaitCompletion();

            if (exitCode != null && exitCode != 0) {
                throw new IllegalStateException("Scanner container failed with exit code " + exitCode + ": " + logs);
            }

            if (!Files.exists(plan.reportFile()) && !logs.isEmpty()) {
                // Some scanners, such as Syft, can emit the report to stdout more reliably than to a mounted file.
                Files.writeString(plan.reportFile(), logs.toString(), StandardCharsets.UTF_8);
            }

            return new ToolExecutionResult(
                plan.reportFile(),
                plan.reportFormat(),
                plan.image(),
                plan.imageVersion(),
                logs.toString()
            );
        } finally {
            dockerClient.removeContainerCmd(container.getId()).withForce(true).exec();
        }
    }

    private Bind[] buildBinds(ScannerExecutionPlan plan, Path workspacePath, Path outputDirectory, Path tempDirectory) throws IOException {
        List<Bind> binds = new ArrayList<>();
        binds.add(new Bind(workspacePath.toAbsolutePath().toString(), new Volume(CONTAINER_WORKSPACE)));
        binds.add(new Bind(outputDirectory.toAbsolutePath().toString(), new Volume(CONTAINER_OUTPUT)));
        binds.add(new Bind(tempDirectory.toAbsolutePath().toString(), new Volume(CONTAINER_TMP)));

        Path cacheDirectory = scannerRuntimePaths.toolCacheDirectory(plan.tool());
        if (usesCache(plan.tool())) {
            Files.createDirectories(cacheDirectory);
            binds.add(new Bind(
                cacheDirectory.toAbsolutePath().toString(),
                new Volume(cacheMountPath(plan.tool()))
            ));
        }

        return binds.toArray(Bind[]::new);
    }

    private boolean usesCache(com.cyberork.securityorchestration.domain.scan.ScanTool tool) {
        return tool == com.cyberork.securityorchestration.domain.scan.ScanTool.TRIVY
            || tool == com.cyberork.securityorchestration.domain.scan.ScanTool.SEMGREP;
    }

    private String cacheMountPath(com.cyberork.securityorchestration.domain.scan.ScanTool tool) {
        return switch (tool) {
            case TRIVY -> CONTAINER_TRIVY_CACHE;
            case SEMGREP -> CONTAINER_SEMGREP_CACHE;
            default -> CONTAINER_TMP;
        };
    }

    private void pullImageIfNeeded(ScannerConfig scannerConfig, String image, ScannerPullPolicy pullPolicy) throws InterruptedException {
        if (!shouldPull(scannerConfig, image, pullPolicy)) {
            return;
        }

        dockerClient.pullImageCmd(image)
            .exec(new PullImageResultCallback() {
                @Override
                public void onNext(PullResponseItem item) {
                    super.onNext(item);
                }
            })
            .awaitCompletion();
        scannerConfigService.markPulled(scannerConfig);
    }

    private boolean shouldPull(ScannerConfig scannerConfig, String image, ScannerPullPolicy pullPolicy) {
        InspectImageResponse inspected = null;
        try {
            inspected = dockerClient.inspectImageCmd(image).exec();
        } catch (RuntimeException ignored) {
            return pullPolicy != ScannerPullPolicy.NEVER;
        }

        return switch (pullPolicy) {
            case NEVER -> false;
            case ALWAYS -> true;
            case IF_NOT_PRESENT -> inspected == null;
            case REFRESH_DAILY -> inspected == null
                || scannerConfig.getLastPulledAt() == null
                || scannerConfig.getLastPulledAt().isBefore(OffsetDateTime.now().minusDays(1));
        };
    }
}
