package com.snidel.store.order.dto.response;

import com.snidel.store.payment.domain.PaymentStatus;
import com.snidel.store.payment.domain.PaymentTransactionStatus;
import com.snidel.store.payment.domain.PaymentTransactionType;

import java.math.BigDecimal;
import java.time.Instant;

public record RefundResponse(
        Long transactionId,
        String orderCode,
        PaymentTransactionType type,
        PaymentTransactionStatus status,
        BigDecimal amount,
        PaymentStatus orderPaymentStatus,
        String refundReason,
        Instant createdAt
) {
}
