package com.snidel.store.order.dto.request;

import com.snidel.store.order.domain.ShipmentStatus;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record UpdateShipmentRequest(
        @Size(max = 64, message = "Mã vận đơn tối đa 64 ký tự.")
        String trackingCode,

        ShipmentStatus status,

        Instant codCollectedAt,

        Instant codRemittedAt
) {
}
