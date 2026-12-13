package com.snidel.store.shared.event;

public record UserSyncedEvent(
        Long userId,
        String normalizedEmail,
        boolean emailVerified
) {
}
