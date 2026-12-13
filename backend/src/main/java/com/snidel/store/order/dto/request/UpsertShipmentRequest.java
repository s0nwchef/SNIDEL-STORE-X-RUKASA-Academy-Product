package com.snidel.store.order.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record UpsertShipmentRequest(
        @NotBlank(message = "Đơn vị vận chuyển không được để trống.")
        @Size(max = 40, message = "Đơn vị vận chuyển tối đa 40 ký tự.")
        String carrier,

        @Size(max = 64, message = "Mã vận đơn tối đa 64 ký tự.")
        String trackingCode,

        @DecimalMin(value = "0", message = "Phí vận chuyển thực tế phải >= 0.")
        BigDecimal shippingFeeActual,

        @DecimalMin(value = "0", message = "Số tiền thu hộ COD phải >= 0.")
        BigDecimal codAmount
) {
}
