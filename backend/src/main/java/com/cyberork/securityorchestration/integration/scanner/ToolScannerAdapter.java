package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.domain.scan.ScanTool;
import com.cyberork.securityorchestration.domain.scanner.ScannerConfig;

import java.nio.file.Path;

public interface ToolScannerAdapter {

    boolean supports(ScanTool tool);

    ScannerExecutionPlan createPlan(ScannerConfig scannerConfig, Path workspacePath, Path outputDirectory);
}
