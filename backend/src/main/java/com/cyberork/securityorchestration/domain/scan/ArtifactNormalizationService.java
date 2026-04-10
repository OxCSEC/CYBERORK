package com.cyberork.securityorchestration.domain.scan;

public interface ArtifactNormalizationService {

    ArtifactNormalizationResult normalize(ArtifactNormalizationRequest request) throws Exception;
}
