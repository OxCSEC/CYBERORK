package com.cyberork.securityorchestration.domain.sbom;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/sbom")
public class SbomController {

    private final SbomDocumentRepository repository;

    public SbomController(SbomDocumentRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<SbomDocumentResponse> getDocuments(@RequestParam(required = false) Long assetId) {
        return repository.findAll()
            .stream()
            .filter(document -> assetId == null || document.getAsset().getId().equals(assetId))
            .map(SbomDocumentResponse::from)
            .toList();
    }
}
