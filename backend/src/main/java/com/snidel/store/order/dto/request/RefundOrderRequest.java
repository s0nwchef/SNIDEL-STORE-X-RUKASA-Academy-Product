package com.snidel.store.order.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record RefundOrderRequest(
        @NotNull(message = "Số tiền hoàn không được để trống.")
        @DecimalMin(value = "1", message = "Số tiền hoàn phải lớn hơn 0.")
        BigDecimal amount,

        @NotBlank(message = "Lý do hoàn tiền không được để trống.")
        @Size(max = 500, message = "Lý do hoàn tiền tối đa 500 ký tự.")
        String reason,

        @Size(max = 128, message = "Mã giao dịch đối chiếu tối đa 128 ký tự.")
        String providerTransactionId
) {
}
