package com.snidel.store.identity.api;

public record AuthenticatedUser(
        Long id,
        String firebaseUid,
        String email,
        String fullName,
        String role,
        boolean locked
) {
}
