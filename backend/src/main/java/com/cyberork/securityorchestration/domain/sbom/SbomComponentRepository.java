package com.cyberork.securityorchestration.domain.sbom;

import org.springframework.data.jpa.repository.JpaRepository;

public interface SbomComponentRepository extends JpaRepository<SbomComponent, Long> {

    void deleteBySbomDocumentId(Long sbomDocumentId);
}
