package com.snidel.store.order.dto.response;

import com.snidel.store.order.domain.ShipmentStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record ShipmentResponse(
        Long id,
        String carrier,
        String trackingCode,
        ShipmentStatus status,
        BigDecimal shippingFeeActual,
        BigDecimal codAmount,
        Instant codCollectedAt,
        Instant codRemittedAt,
        Instant shippedAt,
        Instant deliveredAt,
        Instant createdAt
) {
}
