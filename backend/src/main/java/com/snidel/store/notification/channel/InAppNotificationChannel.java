package com.snidel.store.notification.channel;

import com.snidel.store.notification.domain.NotificationType;
import com.snidel.store.notification.entity.Notification;
import com.snidel.store.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class InAppNotificationChannel implements NotificationChannel {

    private final NotificationRepository notificationRepository;

    @Override
    public void send(Long userId, String recipientEmail, NotificationType type, String title, String body, String referenceCode) {
        // Đơn guest (userId == null) không chèn vào bảng notifications (tránh lỗi FK NOT NULL)
        if (userId == null) {
            return;
        }
        Notification notification = Notification.builder()
                .userId(userId)
                .type(type)
                .title(title)
                .body(body)
                .referenceCode(referenceCode)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
    }
}
