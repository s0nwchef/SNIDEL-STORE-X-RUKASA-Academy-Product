package com.snidel.store.order.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GuestOrderLookupRequest(
        @NotBlank(message = "Mã đơn hàng không được để trống.")
        @Size(max = 32, message = "Mã đơn hàng tối đa 32 ký tự.")
        String orderCode,

        @NotBlank(message = "Email hoặc số điện thoại không được để trống.")
        @Size(max = 255, message = "Thông tin liên hệ tối đa 255 ký tự.")
        String contact
) {
}
