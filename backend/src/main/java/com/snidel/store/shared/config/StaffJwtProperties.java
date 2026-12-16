package com.snidel.store.shared.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.staff-jwt")
public record StaffJwtProperties(
        String secret,
        long expirationHours
) {
}
