package com.snidel.store.identity.dto.response;

import java.time.Instant;

public record StaffLoginResponse(
        String accessToken,
        Instant expiresAt,
        UserProfileResponse user
) {
}
