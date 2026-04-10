package com.cyberork.securityorchestration.domain.finding;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FindingRepository extends JpaRepository<Finding, Long> {

    void deleteByScanResultId(Long scanResultId);

    List<Finding> findByAssetId(Long assetId);

    List<Finding> findByScanResultScanJobId(Long scanJobId);
}
