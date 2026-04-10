package com.cyberork.securityorchestration.integration.gitlab;

import org.springframework.util.StringUtils;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.List;

@Component
public class GitLabClient {

    private final WebClient.Builder webClientBuilder;

    public GitLabClient(WebClient.Builder webClientBuilder) {
        this.webClientBuilder = webClientBuilder;
    }

    public List<GitLabProjectResponse> fetchProjects(String baseUrl, String token, String groupPath) {
        WebClient gitLabWebClient = webClientBuilder
            .baseUrl(baseUrl)
            .defaultHeader("PRIVATE-TOKEN", token)
            .build();

        List<GitLabProjectResponse> projects = new ArrayList<>();
        int page = 1;
        int perPage = 100;

        while (true) {
            int currentPage = page;
            List<GitLabProjectResponse> pageItems = gitLabWebClient.get()
                .uri(uriBuilder -> {
                    if (StringUtils.hasText(groupPath)) {
                        return uriBuilder
                            .path("/groups/{groupPath}/projects")
                            .queryParam("include_subgroups", true)
                            .queryParam("simple", true)
                            .queryParam("per_page", perPage)
                            .queryParam("page", currentPage)
                            .build(groupPath);
                    }

                    return uriBuilder
                        .path("/projects")
                        .queryParam("membership", true)
                        .queryParam("simple", true)
                        .queryParam("per_page", perPage)
                        .queryParam("page", currentPage)
                        .build();
                })
                .retrieve()
                .bodyToFlux(GitLabProjectResponse.class)
                .collectList()
                .blockOptional()
                .orElse(List.of());

            projects.addAll(pageItems);
            if (pageItems.size() < perPage) {
                break;
            }
            page++;
        }

        return projects;
    }
}
