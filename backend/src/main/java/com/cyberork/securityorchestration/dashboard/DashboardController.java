package com.cyberork.securityorchestration.dashboard;

import com.cyberork.securityorchestration.domain.asset.AssetRepository;
import com.cyberork.securityorchestration.domain.scan.ScanResultRepository;
import com.cyberork.securityorchestration.domain.scan.ScanStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final AssetRepository assetRepository;
    private final ScanResultRepository scanResultRepository;

    public DashboardController(AssetRepository assetRepository, ScanResultRepository scanResultRepository) {
        this.assetRepository = assetRepository;
        this.scanResultRepository = scanResultRepository;
    }

    @GetMapping("/summary")
    public DashboardSummary getSummary() {
        long totalScans = scanResultRepository.count();
        long runningScans = scanResultRepository.findAll().stream()
            .filter(scan -> scan.getStatus() == ScanStatus.RUNNING)
            .count();
        long failedScans = scanResultRepository.findAll().stream()
            .filter(scan -> scan.getStatus() == ScanStatus.FAILED)
            .count();

        return new DashboardSummary(
            assetRepository.count(),
            totalScans,
            runningScans,
            failedScans
        );
    }
}

