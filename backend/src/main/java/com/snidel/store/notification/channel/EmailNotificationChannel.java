package com.snidel.store.notification.channel;

import com.snidel.store.notification.domain.NotificationType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class EmailNotificationChannel implements NotificationChannel {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    public EmailNotificationChannel(ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.mailSenderProvider = mailSenderProvider;
    }

    @Override
    public void send(Long userId, String recipientEmail, NotificationType type, String title, String body, String referenceCode) {
        if (recipientEmail == null || recipientEmail.isBlank()) {
            return;
        }
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.info("[Email-LogOnly] to={} type={} ref={} title={}", recipientEmail, type, referenceCode, title);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(recipientEmail);
            message.setSubject("[SNIDEL × ASA & RUKA] " + title);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception ex) {
            log.warn("Không gửi được email thông báo tới {} (ref={}): {}", recipientEmail, referenceCode, ex.getMessage());
        }
    }
}
