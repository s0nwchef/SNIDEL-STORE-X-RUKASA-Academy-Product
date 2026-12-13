package com.snidel.store.order.dto.request;

import com.snidel.store.payment.domain.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PlaceOrderRequest(
        Long addressId,

        @Size(max = 150, message = "Tên người nhận tối đa 150 ký tự.")
        String recipientName,

        @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự.")
        String recipientPhone,

        @Size(max = 500, message = "Địa chỉ giao hàng tối đa 500 ký tự.")
        String shippingAddress,

        @NotNull(message = "Phương thức thanh toán không được để trống.")
        PaymentMethod paymentMethod,

        @Size(max = 500, message = "Ghi chú tối đa 500 ký tự.")
        String note
) {
}
