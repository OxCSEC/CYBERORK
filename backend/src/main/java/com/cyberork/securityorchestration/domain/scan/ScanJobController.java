package com.cyberork.securityorchestration.domain.scan;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/scan-jobs")
public class ScanJobController {

    private final ScanJobService scanJobService;

    public ScanJobController(ScanJobService scanJobService) {
        this.scanJobService = scanJobService;
    }

    @GetMapping
    public List<ScanJobResponse> getJobs() {
        return scanJobService.getJobs();
    }

    @GetMapping("/{scanJobId}")
    public ScanJobDetailResponse getJob(@PathVariable Long scanJobId) {
        return scanJobService.getJobDetail(scanJobId);
    }

    @GetMapping("/{scanJobId}/results")
    public List<ScanResultResponse> getJobResults(@PathVariable Long scanJobId) {
        return scanJobService.getJobResults(scanJobId);
    }

    @GetMapping("/{scanJobId}/findings")
    public List<com.cyberork.securityorchestration.domain.finding.FindingResponse> getJobFindings(@PathVariable Long scanJobId) {
        return scanJobService.getJobFindings(scanJobId);
    }

    @GetMapping("/{scanJobId}/sbom")
    public List<com.cyberork.securityorchestration.domain.sbom.SbomDocumentResponse> getJobSbomDocuments(@PathVariable Long scanJobId) {
        return scanJobService.getJobSbomDocuments(scanJobId);
    }

    @GetMapping("/{scanJobId}/artifacts")
    public List<ScanJobArtifactResponse> getJobArtifacts(@PathVariable Long scanJobId) {
        return scanJobService.getJobArtifacts(scanJobId);
    }

    @GetMapping("/{scanJobId}/progress")
    public ScanJobProgressResponse getJobProgress(@PathVariable Long scanJobId) {
        return scanJobService.getJobProgress(scanJobId);
    }

    @PostMapping
    public ScanJobResponse startJob(@Valid @RequestBody StartScanJobRequest request) {
        return scanJobService.startJob(request);
    }
}
