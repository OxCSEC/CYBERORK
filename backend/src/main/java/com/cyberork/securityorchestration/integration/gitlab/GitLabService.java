package com.cyberork.securityorchestration.integration.gitlab;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GitLabService {

    private final GitLabClient gitLabClient;

    public GitLabService(GitLabClient gitLabClient) {
        this.gitLabClient = gitLabClient;
    }

    public List<GitLabProject> fetchProjects(String baseUrl, String token, String groupPath) {
        return gitLabClient.fetchProjects(baseUrl, token, groupPath)
            .stream()
            .map(GitLabProject::from)
            .filter(project -> !project.archived())
            .toList();
    }
}
