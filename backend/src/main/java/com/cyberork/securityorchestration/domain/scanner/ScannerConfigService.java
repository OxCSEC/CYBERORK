package com.cyberork.securityorchestration.domain.scanner;

import com.cyberork.securityorchestration.domain.scan.ScanTool;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ScannerConfigService {

    private final ScannerConfigRepository scannerConfigRepository;

    public ScannerConfigService(ScannerConfigRepository scannerConfigRepository) {
        this.scannerConfigRepository = scannerConfigRepository;
    }

    @Transactional(readOnly = true)
    public ScannerConfig getActiveConfig(ScanTool tool) {
        return scannerConfigRepository.findByToolAndEnabledTrue(tool)
            .orElseThrow(() -> new IllegalStateException("No enabled scanner config found for " + tool));
    }

    @Transactional
    public ScannerConfig markPulled(ScannerConfig scannerConfig) {
        scannerConfig.setLastPulledAt(java.time.OffsetDateTime.now());
        return scannerConfigRepository.save(scannerConfig);
    }
}
