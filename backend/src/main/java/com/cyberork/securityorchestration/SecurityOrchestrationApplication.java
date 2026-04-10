package com.cyberork.securityorchestration;

import com.cyberork.securityorchestration.config.DockerProperties;
import com.cyberork.securityorchestration.config.CryptoProperties;
import com.cyberork.securityorchestration.config.GitLabProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties({GitLabProperties.class, DockerProperties.class, CryptoProperties.class})
public class SecurityOrchestrationApplication {

    public static void main(String[] args) {
        SpringApplication.run(SecurityOrchestrationApplication.class, args);
    }
}
