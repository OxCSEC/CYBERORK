package com.cyberork.securityorchestration.domain.finding;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/findings")
public class FindingController {

    private final FindingRepository findingRepository;

    public FindingController(FindingRepository findingRepository) {
        this.findingRepository = findingRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<FindingResponse> getFindings(@RequestParam(required = false) Long assetId) {
        List<Finding> findings = assetId == null
            ? findingRepository.findAll()
            : findingRepository.findByAssetId(assetId);
        return findings.stream()
            .map(FindingResponse::from)
            .toList();
    }
}
