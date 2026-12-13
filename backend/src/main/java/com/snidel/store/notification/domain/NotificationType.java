package com.snidel.store.notification.domain;

public enum NotificationType {
    ORDER_PLACED,
    ORDER_CONFIRMED,
    ORDER_SHIPPING,
    ORDER_COMPLETED,
    ORDER_CANCELLED,
    ORDER_REJECTED,
    DELIVERY_FAILED,
    PAYMENT_SUCCEEDED,
    PAYMENT_FAILED
}
