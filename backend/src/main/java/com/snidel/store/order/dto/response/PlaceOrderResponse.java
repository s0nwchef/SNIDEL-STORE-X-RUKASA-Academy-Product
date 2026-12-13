package com.snidel.store.order.dto.response;

import com.snidel.store.payment.api.PaymentSessionResponse;

public record PlaceOrderResponse(
        OrderDetailResponse order,
        PaymentSessionResponse payment
) {
}
