package com.cyberork.securityorchestration.domain.sbom;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SbomDocumentRepository extends JpaRepository<SbomDocument, Long> {

    List<SbomDocument> findByScanResultScanJobId(Long scanJobId);
}
