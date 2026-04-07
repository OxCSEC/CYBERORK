package com.cyberork.securityorchestration.domain.scan;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record ScanExecutionRequest(
    @NotNull Long assetId,
    @NotNull ScanTool tool,
    @NotBlank String image,
    @NotEmpty List<String> arguments
) {
}

