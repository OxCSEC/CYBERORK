package com.cyberork.securityorchestration.domain.scan;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class ScanJobExecutionService {

    private final ScanOrchestratorService scanOrchestratorService;

    public ScanJobExecutionService(ScanOrchestratorService scanOrchestratorService) {
        this.scanOrchestratorService = scanOrchestratorService;
    }

    @Async("scanJobExecutor")
    public void executeAsync(Long scanJobId) {
        scanOrchestratorService.orchestrate(scanJobId);
    }
}
