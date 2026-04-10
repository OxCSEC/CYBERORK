package com.cyberork.securityorchestration.domain.scanner;

import com.cyberork.securityorchestration.domain.scan.ScanTool;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ScannerConfigRepository extends JpaRepository<ScannerConfig, Long> {

    Optional<ScannerConfig> findByToolAndEnabledTrue(ScanTool tool);
}
