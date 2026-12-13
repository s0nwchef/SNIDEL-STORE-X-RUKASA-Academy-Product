package com.snidel.store.payment.api;

import com.snidel.store.payment.domain.PaymentStatus;
import com.snidel.store.payment.domain.PaymentTransactionStatus;
import com.snidel.store.payment.domain.PaymentTransactionType;

import java.math.BigDecimal;
import java.time.Instant;

public record RefundResult(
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
