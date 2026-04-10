package com.cyberork.securityorchestration.domain.scan;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ScanJobRepository extends JpaRepository<ScanJob, Long> {

    List<ScanJob> findAllByOrderByStartedAtDesc();
}
