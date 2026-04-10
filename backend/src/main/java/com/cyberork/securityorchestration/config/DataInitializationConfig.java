package com.cyberork.securityorchestration.config;

import com.cyberork.securityorchestration.domain.user.UserRole;
import com.cyberork.securityorchestration.domain.user.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializationConfig {
    private static final Logger log = LoggerFactory.getLogger(DataInitializationConfig.class);

    @Bean
    public CommandLineRunner initializeDefaultUsers(UserService userService) {
        return args -> {
            userService.initializeDefaultUsers();
            log.info("Default users initialized");
            
            // Initialize Users panel users
            initializeUsersPanelUsers(userService);
            log.info("Users panel seed data initialized");
        };
    }

    private void initializeUsersPanelUsers(UserService userService) {
        // Ayse Demir - Admin
        if (userService.getUserByEmail("ayse.demir@cyberork.io").isEmpty()) {
            userService.createUser(
                    "ayse.demir@cyberork.io",
                    "password123",
                    "Ayse Demir",
                    UserRole.ADMIN
            );
        }

        // Mert Kaya - Analyst
        if (userService.getUserByEmail("mert.kaya@cyberork.io").isEmpty()) {
            userService.createUser(
                    "mert.kaya@cyberork.io",
                    "password123",
                    "Mert Kaya",
                    UserRole.ANALYST
            );
        }

        // Selin Yildiz - Viewer
        if (userService.getUserByEmail("selin.yildiz@cyberork.io").isEmpty()) {
            userService.createUser(
                    "selin.yildiz@cyberork.io",
                    "password123",
                    "Selin Yildiz",
                    UserRole.VIEWER
            );
        }
    }
}
