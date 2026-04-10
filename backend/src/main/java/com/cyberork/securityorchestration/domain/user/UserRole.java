package com.cyberork.securityorchestration.domain.user;

import java.util.Arrays;

public enum UserRole {
    ADMIN("admin"),
    ANALYST("analyst"),
    VIEWER("viewer");

    private final String value;

    UserRole(String value) {
        this.value = value;
    }

    public String getValue() {
        return value;
    }

    public static UserRole from(String rawValue) {
        return Arrays.stream(values())
                .filter(role -> role.name().equalsIgnoreCase(rawValue) || role.value.equalsIgnoreCase(rawValue))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unsupported role: " + rawValue));
    }
}
