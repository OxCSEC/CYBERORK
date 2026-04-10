package com.cyberork.securityorchestration.integration.scanner;

import java.nio.file.Path;

public record ToolExecutionResult(
    Path reportFile,
    String reportFormat,
    String image,
    String imageVersion,
    String logOutput
) {
}
