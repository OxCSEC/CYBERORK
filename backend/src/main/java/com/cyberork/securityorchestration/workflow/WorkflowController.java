package com.cyberork.securityorchestration.workflow;

import com.cyberork.securityorchestration.domain.scan.ScanExecutionRequest;
import com.cyberork.securityorchestration.domain.scan.ScanResultResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workflows")
public class WorkflowController {

    private final WorkflowService workflowService;

    public WorkflowController(WorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    @PostMapping("/scans")
    public ScanResultResponse startScan(@Valid @RequestBody ScanExecutionRequest request) {
        return workflowService.startScan(request);
    }
}

