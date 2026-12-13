package com.snidel.store.shared.event;

public record OrderStatusChangedEvent(
        Long orderId,
        String orderCode,
        Long userId,
        String recipientEmail,
        String fromStatus,
        String toStatus,
        String reason
) {
}
