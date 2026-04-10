package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.domain.scan.ScanTool;
import com.cyberork.securityorchestration.domain.scanner.ScannerConfig;
import org.springframework.stereotype.Component;

import java.nio.file.Path;
import java.util.List;

@Component
public class TrivyScannerAdapter implements ToolScannerAdapter {

    @Override
    public boolean supports(ScanTool tool) {
        return tool == ScanTool.TRIVY;
    }

    @Override
    public ScannerExecutionPlan createPlan(ScannerConfig scannerConfig, Path workspacePath, Path outputDirectory) {
        Path reportFile = outputDirectory.resolve("trivy.json");
        return new ScannerExecutionPlan(
            ScanTool.TRIVY,
            scannerConfig.imageRef(),
            scannerConfig.getImageTag(),
            scannerConfig.getPullPolicy(),
            List.of("fs", "--format", "json", "--output", "/output/trivy.json", "/workspace"),
            reportFile,
            scannerConfig.getReportFormat(),
            scannerConfig.getTimeoutSeconds()
        );
    }
}
