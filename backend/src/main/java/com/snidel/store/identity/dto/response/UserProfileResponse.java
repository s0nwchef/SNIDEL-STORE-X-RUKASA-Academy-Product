package com.snidel.store.identity.dto.response;

import com.snidel.store.identity.domain.UserRole;
import com.snidel.store.identity.domain.UserStatus;
import com.snidel.store.identity.entity.User;

import java.time.Instant;

public record UserProfileResponse(
        Long id,
        String firebaseUid,
        String email,
        String fullName,
        String phone,
        String avatarUrl,
        UserRole role,
        UserStatus status,
        Instant createdAt
) {
    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getFirebaseUid(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getAvatarUrl(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt()
        );
    }
}
