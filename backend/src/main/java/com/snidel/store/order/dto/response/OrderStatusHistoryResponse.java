package com.snidel.store.order.dto.response;

import com.snidel.store.order.domain.ActorType;
import com.snidel.store.order.domain.OrderStatus;

import java.time.Instant;

public record OrderStatusHistoryResponse(
        OrderStatus fromStatus,
        OrderStatus toStatus,
        ActorType actorType,
        String reason,
        Instant createdAt
) {
}
