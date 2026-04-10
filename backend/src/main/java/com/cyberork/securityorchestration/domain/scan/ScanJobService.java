package com.cyberork.securityorchestration.domain.scan;

import com.cyberork.securityorchestration.domain.asset.AssetRepository;
import com.cyberork.securityorchestration.domain.finding.FindingRepository;
import com.cyberork.securityorchestration.domain.finding.FindingResponse;
import com.cyberork.securityorchestration.domain.sbom.SbomDocumentRepository;
import com.cyberork.securityorchestration.domain.sbom.SbomDocumentResponse;
import com.cyberork.securityorchestration.domain.user.User;
import com.cyberork.securityorchestration.domain.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class ScanJobService {

    private final AssetRepository assetRepository;
    private final ScanJobRepository scanJobRepository;
    private final ScanResultRepository scanResultRepository;
    private final FindingRepository findingRepository;
    private final SbomDocumentRepository sbomDocumentRepository;
    private final ScanJobExecutionService scanJobExecutionService;
    private final UserRepository userRepository;

    public ScanJobService(
        AssetRepository assetRepository,
        ScanJobRepository scanJobRepository,
        ScanResultRepository scanResultRepository,
        FindingRepository findingRepository,
        SbomDocumentRepository sbomDocumentRepository,
        ScanJobExecutionService scanJobExecutionService,
        UserRepository userRepository
    ) {
        this.assetRepository = assetRepository;
        this.scanJobRepository = scanJobRepository;
        this.scanResultRepository = scanResultRepository;
        this.findingRepository = findingRepository;
        this.sbomDocumentRepository = sbomDocumentRepository;
        this.scanJobExecutionService = scanJobExecutionService;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ScanJobResponse> getJobs() {
        return scanJobRepository.findAllByOrderByStartedAtDesc()
            .stream()
            .map(ScanJobResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public ScanJobDetailResponse getJobDetail(Long scanJobId) {
        ScanJob job = scanJobRepository.findById(scanJobId)
            .orElseThrow(() -> new IllegalArgumentException("Scan job not found: " + scanJobId));

        List<ScanResult> results = scanResultRepository.findByScanJobId(scanJobId);
        List<ScanResultResponse> resultResponses = results.stream()
            .map(ScanResultResponse::from)
            .toList();
        List<FindingResponse> findings = findingRepository.findByScanResultScanJobId(scanJobId).stream()
            .map(FindingResponse::from)
            .toList();
        List<SbomDocumentResponse> sbomDocuments = sbomDocumentRepository.findByScanResultScanJobId(scanJobId).stream()
            .map(SbomDocumentResponse::from)
            .toList();
        List<ScanJobArtifactResponse> artifacts = results.stream()
            .filter(result -> result.getArtifactPath() != null && !result.getArtifactPath().isBlank())
            .map(ScanJobArtifactResponse::from)
            .toList();

        ScanJobProgressResponse progress = buildProgress(job);

        return new ScanJobDetailResponse(
            job.getId(),
            job.getAsset().getId(),
            job.getAsset().getName(),
            job.getBranch(),
            job.getCommitSha(),
            job.getRequestedTools(),
            job.getStatus(),
            job.getSummary(),
            job.getRequestedBy(),
            progress,
            resultResponses,
            findings,
            sbomDocuments,
            artifacts,
            job.getStartedAt(),
            job.getFinishedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<ScanResultResponse> getJobResults(Long scanJobId) {
        ensureJobExists(scanJobId);
        return scanResultRepository.findByScanJobId(scanJobId).stream()
            .map(ScanResultResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<FindingResponse> getJobFindings(Long scanJobId) {
        ensureJobExists(scanJobId);
        return findingRepository.findByScanResultScanJobId(scanJobId).stream()
            .map(FindingResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<SbomDocumentResponse> getJobSbomDocuments(Long scanJobId) {
        ensureJobExists(scanJobId);
        return sbomDocumentRepository.findByScanResultScanJobId(scanJobId).stream()
            .map(SbomDocumentResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ScanJobArtifactResponse> getJobArtifacts(Long scanJobId) {
        ensureJobExists(scanJobId);
        return scanResultRepository.findByScanJobId(scanJobId).stream()
            .filter(result -> result.getArtifactPath() != null && !result.getArtifactPath().isBlank())
            .map(ScanJobArtifactResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public ScanJobProgressResponse getJobProgress(Long scanJobId) {
        ScanJob job = ensureJobExists(scanJobId);
        return buildProgress(job);
    }

    private ScanJob ensureJobExists(Long scanJobId) {
        return scanJobRepository.findById(scanJobId)
            .orElseThrow(() -> new IllegalArgumentException("Scan job not found: " + scanJobId));
    }

    private ScanJobProgressResponse buildProgress(ScanJob job) {
        long running = scanResultRepository.countByScanJobIdAndStatus(job.getId(), ScanStatus.RUNNING);
        long completed = scanResultRepository.countByScanJobIdAndStatus(job.getId(), ScanStatus.COMPLETED);
        long failed = scanResultRepository.countByScanJobIdAndStatus(job.getId(), ScanStatus.FAILED);
        int total = job.getRequestedTools().size();
        long pending = Math.max(0, total - running - completed - failed);

        return new ScanJobProgressResponse(
            total,
            pending,
            running,
            completed,
            failed
        );
    }

    @Transactional
    public ScanJobResponse startJob(StartScanJobRequest request) {
        var asset = assetRepository.findById(request.assetId())
            .orElseThrow(() -> new IllegalArgumentException("Asset not found: " + request.assetId()));

        ScanJob job = new ScanJob();
        job.setAsset(asset);
        job.setBranch(request.branch() != null && !request.branch().isBlank() ? request.branch() : asset.getDefaultBranch());
        job.setRequestedTools(request.tools());
        job.setStatus(ScanJobStatus.PENDING);
        job.setSummary("Queued for execution");
        job.setRequestedBy(resolveRequestedBy(request.requestedByUserId()));
        ScanJob savedJob = scanJobRepository.save(job);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                scanJobExecutionService.executeAsync(savedJob.getId());
            }
        });
        return ScanJobResponse.from(savedJob);
    }

    private String resolveRequestedBy(String requestedByUserId) {
        if (!StringUtils.hasText(requestedByUserId)) {
            return "anonymous";
        }

        User user = userRepository.findById(requestedByUserId)
            .orElseThrow(() -> new IllegalArgumentException("Requested by user not found: " + requestedByUserId));

        return user.getName() + " <" + user.getEmail() + ">";
    }
}
