package com.cyberork.securityorchestration.domain.integration;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface GitLabConnectionRepository extends JpaRepository<GitLabConnection, Long> {

    Optional<GitLabConnection> findFirstByEnabledTrueOrderByIdAsc();
}
