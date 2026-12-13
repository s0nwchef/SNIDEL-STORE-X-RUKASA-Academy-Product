package com.snidel.store.payment.domain;

public enum PaymentTransactionStatus {
    INITIATED,
    PENDING,
    SUCCEEDED,
    FAILED,
    CANCELLED,
    EXPIRED,
    AMOUNT_MISMATCH
}
