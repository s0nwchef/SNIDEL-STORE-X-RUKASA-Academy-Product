package com.snidel.store.shared.event;

import java.math.BigDecimal;

public record PaymentOutcomeEvent(
        Long orderId,
        String orderCode,
        Long userId,
        String recipientEmail,
        boolean succeeded,
        BigDecimal amount,
        String detail
) {
}
