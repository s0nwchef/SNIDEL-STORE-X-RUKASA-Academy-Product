package com.snidel.store.shared.event;

import java.math.BigDecimal;

public record OrderPlacedEvent(
        Long orderId,
        String orderCode,
        Long userId,
        String recipientEmail,
        BigDecimal totalAmount,
        String paymentMethod
) {
}
