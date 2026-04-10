package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.domain.scan.ScanTool;
import com.cyberork.securityorchestration.domain.scanner.ScannerConfig;
import org.springframework.stereotype.Component;

import java.nio.file.Path;
import java.util.List;

@Component
public class SemgrepScannerAdapter implements ToolScannerAdapter {

    @Override
    public boolean supports(ScanTool tool) {
        return tool == ScanTool.SEMGREP;
    }

    @Override
    public ScannerExecutionPlan createPlan(ScannerConfig scannerConfig, Path workspacePath, Path outputDirectory) {
        Path reportFile = outputDirectory.resolve("semgrep.json");
        return new ScannerExecutionPlan(
            ScanTool.SEMGREP,
            scannerConfig.imageRef(),
            scannerConfig.getImageTag(),
            scannerConfig.getPullPolicy(),
            List.of("scan", "--config", "auto", "--json", "--output", "/output/semgrep.json", "/workspace"),
            reportFile,
            scannerConfig.getReportFormat(),
            scannerConfig.getTimeoutSeconds()
        );
    }
}
