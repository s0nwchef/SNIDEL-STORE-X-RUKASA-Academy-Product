package com.snidel.store.payment.dto.response;

import com.snidel.store.payment.domain.PaymentMethod;
import com.snidel.store.payment.domain.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record PaymentStatusResponse(
        String orderCode,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        BigDecimal amount,
        Instant paidAt
) {
}
