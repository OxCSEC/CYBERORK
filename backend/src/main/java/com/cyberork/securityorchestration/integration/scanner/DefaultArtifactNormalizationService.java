package com.cyberork.securityorchestration.integration.scanner;

import com.cyberork.securityorchestration.domain.asset.Asset;
import com.cyberork.securityorchestration.domain.finding.Finding;
import com.cyberork.securityorchestration.domain.finding.FindingRepository;
import com.cyberork.securityorchestration.domain.sbom.SbomComponent;
import com.cyberork.securityorchestration.domain.sbom.SbomComponentRepository;
import com.cyberork.securityorchestration.domain.sbom.SbomDocument;
import com.cyberork.securityorchestration.domain.sbom.SbomDocumentRepository;
import com.cyberork.securityorchestration.domain.scan.ArtifactNormalizationRequest;
import com.cyberork.securityorchestration.domain.scan.ArtifactNormalizationResult;
import com.cyberork.securityorchestration.domain.scan.ArtifactNormalizationService;
import com.cyberork.securityorchestration.domain.scan.NormalizationStatus;
import com.cyberork.securityorchestration.domain.scan.ScanResult;
import com.cyberork.securityorchestration.domain.scan.ScanTool;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;

@Service
public class DefaultArtifactNormalizationService implements ArtifactNormalizationService {

    private final ObjectMapper objectMapper;
    private final FindingRepository findingRepository;
    private final SbomDocumentRepository sbomDocumentRepository;
    private final SbomComponentRepository sbomComponentRepository;

    public DefaultArtifactNormalizationService(
        ObjectMapper objectMapper,
        FindingRepository findingRepository,
        SbomDocumentRepository sbomDocumentRepository,
        SbomComponentRepository sbomComponentRepository
    ) {
        this.objectMapper = objectMapper;
        this.findingRepository = findingRepository;
        this.sbomDocumentRepository = sbomDocumentRepository;
        this.sbomComponentRepository = sbomComponentRepository;
    }

    @Override
    @Transactional
    public ArtifactNormalizationResult normalize(ArtifactNormalizationRequest request) throws IOException {
        ScanResult scanResult = request.scanResult();
        if (scanResult.getArtifactPath() == null) {
            return new ArtifactNormalizationResult(0, NormalizationStatus.FAILED, "Report path is missing");
        }

        JsonNode root = objectMapper.readTree(Files.readString(java.nio.file.Path.of(scanResult.getArtifactPath())));
        int normalizedCount = switch (scanResult.getTool()) {
            case SEMGREP -> persistSemgrepFindings(scanResult, root);
            case TRIVY -> persistTrivyFindings(scanResult, root);
            case SYFT -> persistSbom(scanResult, root);
            default -> 0;
        };

        return new ArtifactNormalizationResult(normalizedCount, NormalizationStatus.COMPLETED, null);
    }

    private int persistSemgrepFindings(ScanResult scanResult, JsonNode root) {
        findingRepository.deleteByScanResultId(scanResult.getId());
        List<Finding> findings = new ArrayList<>();
        for (JsonNode resultNode : root.path("results")) {
            Finding finding = new Finding();
            finding.setScanResult(scanResult);
            finding.setAsset(scanResult.getAsset());
            finding.setScanner(ScanTool.SEMGREP);
            finding.setCategory("SAST");
            finding.setRuleId(resultNode.path("check_id").asText(null));
            finding.setSeverity(resultNode.path("extra").path("severity").asText("UNKNOWN"));
            finding.setTitle(resultNode.path("extra").path("message").asText("Semgrep finding"));
            finding.setDescription(resultNode.path("extra").path("metadata").toString());
            finding.setFilePath(resultNode.path("path").asText(null));
            finding.setLineStart(resultNode.path("start").path("line").asInt(0));
            finding.setLineEnd(resultNode.path("end").path("line").asInt(0));
            finding.setFingerprint(fingerprint(
                scanResult.getAsset(),
                finding.getScanner().name(),
                finding.getRuleId(),
                finding.getFilePath(),
                String.valueOf(finding.getLineStart())
            ));
            findings.add(finding);
        }
        findingRepository.saveAll(findings);
        return findings.size();
    }

    private int persistTrivyFindings(ScanResult scanResult, JsonNode root) {
        findingRepository.deleteByScanResultId(scanResult.getId());
        List<Finding> findings = new ArrayList<>();
        for (JsonNode resultNode : root.path("Results")) {
            for (JsonNode vulnerabilityNode : resultNode.path("Vulnerabilities")) {
                Finding finding = new Finding();
                finding.setScanResult(scanResult);
                finding.setAsset(scanResult.getAsset());
                finding.setScanner(ScanTool.TRIVY);
                finding.setCategory("SCA");
                finding.setRuleId(vulnerabilityNode.path("VulnerabilityID").asText(null));
                finding.setSeverity(vulnerabilityNode.path("Severity").asText("UNKNOWN"));
                finding.setTitle(vulnerabilityNode.path("Title").asText(vulnerabilityNode.path("PkgName").asText("Trivy finding")));
                finding.setDescription(vulnerabilityNode.path("Description").asText(null));
                finding.setPackageName(vulnerabilityNode.path("PkgName").asText(null));
                finding.setPackageVersion(vulnerabilityNode.path("InstalledVersion").asText(null));
                finding.setCve(vulnerabilityNode.path("VulnerabilityID").asText(null));
                finding.setFilePath(resultNode.path("Target").asText(null));
                finding.setFingerprint(fingerprint(
                    scanResult.getAsset(),
                    finding.getScanner().name(),
                    finding.getRuleId(),
                    finding.getPackageName(),
                    finding.getPackageVersion()
                ));
                findings.add(finding);
            }
        }
        findingRepository.saveAll(findings);
        return findings.size();
    }

    private int persistSbom(ScanResult scanResult, JsonNode root) {
        SbomDocument document = new SbomDocument();
        document.setAsset(scanResult.getAsset());
        document.setScanResult(scanResult);
        document.setFormat("CycloneDX");
        document.setArtifactPath(scanResult.getArtifactPath());

        List<SbomComponent> components = new ArrayList<>();
        for (JsonNode componentNode : root.path("components")) {
            SbomComponent component = new SbomComponent();
            component.setName(componentNode.path("name").asText("unknown"));
            component.setVersion(componentNode.path("version").asText(null));
            component.setType(componentNode.path("type").asText(null));
            component.setPurl(componentNode.path("purl").asText(null));
            component.setLicenses(componentNode.path("licenses").toString());
            components.add(component);
        }

        document.setComponentCount(components.size());
        SbomDocument saved = sbomDocumentRepository.save(document);
        for (SbomComponent component : components) {
            component.setSbomDocument(saved);
        }
        sbomComponentRepository.saveAll(components);
        return components.size();
    }

    private String fingerprint(Asset asset, String... values) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            digest.update(("asset:" + asset.getId()).getBytes());
            for (String value : values) {
                if (value != null) {
                    digest.update(value.getBytes());
                }
            }
            return HexFormat.of().formatHex(digest.digest());
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("Fingerprint generation failed", exception);
        }
    }
}
