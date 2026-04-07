package com.cyberork.securityorchestration.workflow;

import com.cyberork.securityorchestration.domain.asset.Asset;
import com.cyberork.securityorchestration.domain.asset.AssetRepository;
import com.cyberork.securityorchestration.domain.scan.ScanExecutionRequest;
import com.cyberork.securityorchestration.domain.scan.ScanResult;
import com.cyberork.securityorchestration.domain.scan.ScanResultResponse;
import com.cyberork.securityorchestration.integration.scanner.ScannerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WorkflowService {

    private final AssetRepository assetRepository;
    private final ScannerService scannerService;

    public WorkflowService(AssetRepository assetRepository, ScannerService scannerService) {
        this.assetRepository = assetRepository;
        this.scannerService = scannerService;
    }

    @Transactional
    public ScanResultResponse startScan(ScanExecutionRequest request) {
        Asset asset = assetRepository.findById(request.assetId())
            .orElseThrow(() -> new IllegalArgumentException("Asset not found: " + request.assetId()));

        ScanResult result = scannerService.runScan(asset, request);
        return ScanResultResponse.from(result);
    }
}

