package com.cyberork.securityorchestration.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

    @Bean
    public WebClient gitLabWebClient(WebClient.Builder builder, GitLabProperties properties) {
        return builder
            .baseUrl(properties.getBaseUrl())
            .defaultHeader("PRIVATE-TOKEN", properties.getToken())
            .build();
    }
}
