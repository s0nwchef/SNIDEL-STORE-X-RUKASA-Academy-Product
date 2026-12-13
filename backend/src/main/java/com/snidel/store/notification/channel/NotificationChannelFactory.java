package com.snidel.store.notification.channel;

import com.snidel.store.notification.domain.NotificationType;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class NotificationChannelFactory {

    private final List<NotificationChannel> channels;

    public void dispatchAll(
            Long userId,
            String recipientEmail,
            NotificationType type,
            String title,
            String body,
            String referenceCode
    ) {
        for (NotificationChannel channel : channels) {
            channel.send(userId, recipientEmail, type, title, body, referenceCode);
        }
    }
}
