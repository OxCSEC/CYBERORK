package com.cyberork.securityorchestration.domain.integration;

import com.cyberork.securityorchestration.integration.gitlab.GitLabProject;
import com.cyberork.securityorchestration.integration.gitlab.GitLabService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
public class GitLabConnectionService {

    private final GitLabConnectionRepository repository;
    private final GitLabService gitLabService;
    private final CryptoService cryptoService;

    public GitLabConnectionService(
        GitLabConnectionRepository repository,
        GitLabService gitLabService,
        CryptoService cryptoService
    ) {
        this.repository = repository;
        this.gitLabService = gitLabService;
        this.cryptoService = cryptoService;
    }

    @Transactional(readOnly = true)
    public List<GitLabConnectionResponse> getConnections() {
        return repository.findAll()
            .stream()
            .map(connection -> GitLabConnectionResponse.from(
                connection,
                cryptoService.mask(cryptoService.decrypt(connection.getTokenEncrypted()))
            ))
            .toList();
    }

    @Transactional
    public GitLabConnectionResponse createConnection(GitLabConnectionRequest request) {
        GitLabConnection connection = new GitLabConnection();
        connection.setName(request.name());
        connection.setBaseUrl(request.baseUrl());
        connection.setTokenEncrypted(cryptoService.encrypt(request.token()));
        connection.setGroupPath(request.groupPath());
        connection.setEnabled(request.enabled() == null || request.enabled());
        return GitLabConnectionResponse.from(repository.save(connection), cryptoService.mask(request.token()));
    }

    @Transactional(readOnly = true)
    public GitLabConnection getActiveConnection() {
        return repository.findFirstByEnabledTrueOrderByIdAsc()
            .orElseThrow(() -> new IllegalStateException("No enabled GitLab connection configured"));
    }

    @Transactional(readOnly = true)
    public GitLabConnection getById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("GitLab connection not found: " + id));
    }

    @Transactional
    public GitLabConnectionTestResponse testConnection(GitLabConnectionRequest request) {
        try {
            List<GitLabProject> projects = gitLabService.fetchProjects(
                request.baseUrl(),
                request.token(),
                request.groupPath()
            );
            return new GitLabConnectionTestResponse(true, projects.size(), "GitLab connection validated");
        } catch (Exception exception) {
            return new GitLabConnectionTestResponse(false, 0, exception.getMessage());
        }
    }

    @Transactional
    public void markSyncResult(GitLabConnection connection, String status, String message) {
        connection.setLastSyncAt(OffsetDateTime.now());
        connection.setLastSyncStatus(status);
        connection.setLastSyncMessage(message);
        repository.save(connection);
    }

    public String decryptToken(GitLabConnection connection) {
        return cryptoService.decrypt(connection.getTokenEncrypted());
    }
}
