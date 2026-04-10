package com.cyberork.securityorchestration.domain.asset;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface AssetRepository extends JpaRepository<Asset, Long> {

    Optional<Asset> findByGitLabConnectionIdAndExternalId(Long gitLabConnectionId, Long externalId);

    @Query("""
        select asset
        from Asset asset
        left join fetch asset.gitLabConnection
        where asset.id = :assetId
        """)
    Optional<Asset> findByIdWithGitLabConnection(@Param("assetId") Long assetId);
}
