package com.cyberork.securityorchestration.domain.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByEmailAndActiveTrue(String email);
    Optional<User> findByEmail(String email);
}
