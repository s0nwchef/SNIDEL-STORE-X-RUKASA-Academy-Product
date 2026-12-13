package com.snidel.store.shared.security;

public record UserAuthSnapshot(
        Long userId,
        String role,
        boolean locked
) {
}
