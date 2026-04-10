package com.cyberork.securityorchestration.domain.integration;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/integrations/gitlab")
public class GitLabConnectionController {

    private final GitLabConnectionService service;

    public GitLabConnectionController(GitLabConnectionService service) {
        this.service = service;
    }

    @GetMapping
    public List<GitLabConnectionResponse> getConnections() {
        return service.getConnections();
    }

    @PostMapping
    public GitLabConnectionResponse createConnection(@Valid @RequestBody GitLabConnectionRequest request) {
        return service.createConnection(request);
    }

    @PostMapping("/test")
    public GitLabConnectionTestResponse testConnection(@Valid @RequestBody GitLabConnectionRequest request) {
        return service.testConnection(request);
    }
}
