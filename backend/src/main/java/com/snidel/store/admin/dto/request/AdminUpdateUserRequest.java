package com.snidel.store.admin.dto.request;

import com.snidel.store.identity.domain.UserRole;
import com.snidel.store.identity.domain.UserStatus;

public record AdminUpdateUserRequest(
        UserRole role,
        UserStatus status
) {
}
