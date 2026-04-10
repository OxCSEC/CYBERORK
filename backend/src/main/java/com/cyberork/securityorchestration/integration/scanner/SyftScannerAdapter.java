package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.domain.scan.ScanTool;
import com.cyberork.securityorchestration.domain.scanner.ScannerConfig;
import org.springframework.stereotype.Component;

import java.nio.file.Path;
import java.util.List;

@Component
public class SyftScannerAdapter implements ToolScannerAdapter {

    @Override
    public boolean supports(ScanTool tool) {
        return tool == ScanTool.SYFT;
    }

    @Override
    public ScannerExecutionPlan createPlan(ScannerConfig scannerConfig, Path workspacePath, Path outputDirectory) {
        Path reportFile = outputDirectory.resolve("syft.cyclonedx.json");
        return new ScannerExecutionPlan(
            ScanTool.SYFT,
            scannerConfig.imageRef(),
            scannerConfig.getImageTag(),
            scannerConfig.getPullPolicy(),
            List.of("-q", "--from", "dir", "/workspace", "-o", "cyclonedx-json"),
            reportFile,
            scannerConfig.getReportFormat(),
            scannerConfig.getTimeoutSeconds()
        );
    }
}
