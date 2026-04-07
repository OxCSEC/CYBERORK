package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.domain.asset.Asset;
import com.cyberork.securityorchestration.domain.scan.ScanExecutionRequest;
import com.cyberork.securityorchestration.domain.scan.ScanResult;

public interface ScannerService {

    ScanResult runScan(Asset asset, ScanExecutionRequest request);
}

