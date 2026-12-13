package com.snidel.store.notification.service;

import com.snidel.store.identity.api.AuthenticatedUser;
import com.snidel.store.identity.api.IdentityApi;
import com.snidel.store.notification.dto.response.NotificationItemResponse;
import com.snidel.store.notification.entity.Notification;
import com.snidel.store.notification.repository.NotificationRepository;
import com.snidel.store.shared.dto.PageResponse;
import com.snidel.store.shared.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private static final int MAX_PAGE_SIZE = 50;

    private final NotificationRepository notificationRepository;
    private final IdentityApi identityApi;

    @Transactional(readOnly = true)
    public PageResponse<NotificationItemResponse> listMyNotifications(String firebaseUid, int page, int size) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
        Pageable pageable = PageRequest.of(safePage, safeSize);

        Page<NotificationItemResponse> result = notificationRepository
                .findByUserIdOrderByCreatedAtDesc(user.id(), pageable)
                .map(NotificationService::toResponse);
        return PageResponse.from(result);
    }

    @Transactional
    public void markAsRead(String firebaseUid, Long notificationId) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        int updated = notificationRepository.markAsRead(notificationId, user.id());
        if (updated == 0) {
            throw new NotFoundException("NOTIFICATION_NOT_FOUND", "Không tìm thấy thông báo.");
        }
    }

    @Transactional
    public void markAllAsRead(String firebaseUid) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        notificationRepository.markAllAsRead(user.id());
    }

    private static NotificationItemResponse toResponse(Notification n) {
        return new NotificationItemResponse(
                n.getId(),
                n.getType(),
                n.getTitle(),
                n.getBody(),
                n.getReferenceCode(),
                n.isRead(),
                n.getCreatedAt()
        );
    }
}
