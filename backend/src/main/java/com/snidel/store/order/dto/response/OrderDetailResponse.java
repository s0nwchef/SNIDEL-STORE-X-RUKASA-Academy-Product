package com.snidel.store.order.dto.response;

import com.snidel.store.order.domain.ActorType;
import com.snidel.store.order.domain.OrderStatus;
import com.snidel.store.payment.domain.PaymentMethod;
import com.snidel.store.payment.domain.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderDetailResponse(
        String orderCode,
        OrderStatus status,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        Instant paymentExpiresAt,
        BigDecimal subtotal,
        BigDecimal shippingFee,
        BigDecimal discountAmount,
        BigDecimal totalAmount,
        String recipientName,
        String recipientPhone,
        String shippingAddress,
        String note,
        String cancelReason,
        ActorType cancelledBy,
        List<OrderItemResponse> items,
        List<ShipmentResponse> shipments,
        List<OrderStatusHistoryResponse> statusHistory,
        Instant createdAt
) {
}
