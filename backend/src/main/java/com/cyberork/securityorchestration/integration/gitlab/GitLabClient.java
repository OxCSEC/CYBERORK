package com.cyberork.securityorchestration.integration.gitlab;

import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Component
public class GitLabClient {

    private final WebClient gitLabWebClient;

    public GitLabClient(WebClient gitLabWebClient) {
        this.gitLabWebClient = gitLabWebClient;
    }

    public List<GitLabProjectResponse> fetchProjects() {
        return gitLabWebClient.get()
            .uri(uriBuilder -> uriBuilder
                .path("/projects")
                .queryParam("membership", true)
                .queryParam("simple", true)
                .queryParam("per_page", 100)
                .build())
            .retrieve()
            .bodyToFlux(GitLabProjectResponse.class)
            .collectList()
            .blockOptional()
            .orElse(List.of());
    }
}

