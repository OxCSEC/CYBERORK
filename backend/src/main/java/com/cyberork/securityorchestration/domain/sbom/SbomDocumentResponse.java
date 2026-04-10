package com.cyberork.securityorchestration.domain.sbom;

public record SbomDocumentResponse(
    Long id,
    Long assetId,
    String assetName,
    String format,
    String artifactPath,
    Integer componentCount
) {

    public static SbomDocumentResponse from(SbomDocument document) {
        return new SbomDocumentResponse(
            document.getId(),
            document.getAsset().getId(),
            document.getAsset().getName(),
            document.getFormat(),
            document.getArtifactPath(),
            document.getComponentCount()
        );
    }
}
