package com.snidel.store.order.dto.response;

import com.snidel.store.order.domain.OrderStatus;
import com.snidel.store.payment.domain.PaymentMethod;
import com.snidel.store.payment.domain.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record OrderSummaryResponse(
        String orderCode,
        OrderStatus status,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        BigDecimal totalAmount,
        int itemCount,
        Instant createdAt
) {
}
