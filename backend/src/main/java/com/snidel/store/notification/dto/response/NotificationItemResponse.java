package com.snidel.store.notification.dto.response;

import com.snidel.store.notification.domain.NotificationType;

import java.time.Instant;

public record NotificationItemResponse(
        Long id,
        NotificationType type,
        String title,
        String body,
        String referenceCode,
        boolean isRead,
        Instant createdAt
) {
}
