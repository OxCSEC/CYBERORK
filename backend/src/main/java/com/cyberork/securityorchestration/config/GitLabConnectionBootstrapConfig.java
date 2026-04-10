package com.cyberork.securityorchestration.config;

import com.cyberork.securityorchestration.domain.integration.CryptoService;
import com.cyberork.securityorchestration.domain.integration.GitLabConnection;
import com.cyberork.securityorchestration.domain.integration.GitLabConnectionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GitLabConnectionBootstrapConfig {

    @Bean
    public CommandLineRunner initializeGitLabConnection(
        GitLabConnectionRepository repository,
        GitLabProperties properties,
        CryptoService cryptoService
    ) {
        return args -> {
            if (repository.count() > 0) {
                return;
            }
            if (properties.getToken() == null || properties.getToken().isBlank() || "change-me".equals(properties.getToken())) {
                return;
            }

            GitLabConnection connection = new GitLabConnection();
            connection.setName("Default GitLab");
            connection.setBaseUrl(properties.getBaseUrl());
            connection.setTokenEncrypted(cryptoService.encrypt(properties.getToken()));
            connection.setEnabled(true);
            repository.save(connection);
        };
    }
}
