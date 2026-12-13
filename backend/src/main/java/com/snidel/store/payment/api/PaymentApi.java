package com.snidel.store.payment.api;

import com.snidel.store.payment.domain.PaymentMethod;
import com.snidel.store.payment.domain.PaymentTransactionStatus;

import java.math.BigDecimal;
import java.time.Instant;

public interface PaymentApi {

    PaymentSessionResponse initiatePayment(Long orderId, String orderCode, PaymentMethod method, BigDecimal amount);

    PaymentSessionResponse retrySePayPayment(Long orderId, String orderCode, BigDecimal amount);

    void markCodPaymentSucceeded(Long orderId, Instant paidAt);

    void markOrderPaymentsTerminal(Long orderId, PaymentTransactionStatus terminalStatus);

    RefundResult recordManualRefund(
            Long orderId,
            String orderCode,
            BigDecimal orderPaidAmount,
            BigDecimal refundAmount,
            String reason,
            String providerTransactionId
    );
}
