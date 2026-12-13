package com.snidel.store.notification.channel;

import com.snidel.store.notification.domain.NotificationType;

public interface NotificationChannel {

    void send(Long userId, String recipientEmail, NotificationType type, String title, String body, String referenceCode);
}
