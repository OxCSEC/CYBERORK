package com.cyberork.securityorchestration.workflow;

import com.cyberork.securityorchestration.domain.asset.Asset;
import com.cyberork.securityorchestration.domain.asset.AssetRepository;
import com.cyberork.securityorchestration.domain.scan.ScanExecutionRequest;
import com.cyberork.securityorchestration.domain.scan.ScanJobResponse;
import com.cyberork.securityorchestration.domain.scan.ScanJobService;
import com.cyberork.securityorchestration.domain.scan.ScanResultResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WorkflowService {

    private final AssetRepository assetRepository;
    private final ScanJobService scanJobService;

    public WorkflowService(AssetRepository assetRepository, ScanJobService scanJobService) {
        this.assetRepository = assetRepository;
        this.scanJobService = scanJobService;
    }

    @Transactional
    public ScanResultResponse startScan(ScanExecutionRequest request) {
        Asset asset = assetRepository.findById(request.assetId())
            .orElseThrow(() -> new IllegalArgumentException("Asset not found: " + request.assetId()));

        ScanJobResponse jobResponse = scanJobService.startJob(
            new com.cyberork.securityorchestration.domain.scan.StartScanJobRequest(
                asset.getId(),
                asset.getDefaultBranch(),
                List.of(request.tool()),
                null
            )
        );

        return new ScanResultResponse(
            null,
            jobResponse.id(),
            asset.getId(),
            request.tool(),
            jobResponse.status() == com.cyberork.securityorchestration.domain.scan.ScanJobStatus.COMPLETED
                ? com.cyberork.securityorchestration.domain.scan.ScanStatus.COMPLETED
                : com.cyberork.securityorchestration.domain.scan.ScanStatus.RUNNING,
            null,
            jobResponse.summary(),
            null,
            null,
            null,
            null,
            null,
            null,
            jobResponse.startedAt(),
            jobResponse.finishedAt()
        );
    }
}
