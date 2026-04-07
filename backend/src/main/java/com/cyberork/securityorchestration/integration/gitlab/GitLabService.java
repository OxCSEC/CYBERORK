package com.cyberork.securityorchestration.integration.gitlab;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GitLabService {

    private final GitLabClient gitLabClient;

    public GitLabService(GitLabClient gitLabClient) {
        this.gitLabClient = gitLabClient;
    }

    public List<GitLabProject> fetchProjects() {
        return gitLabClient.fetchProjects()
            .stream()
            .map(GitLabProject::from)
            .toList();
    }
}

