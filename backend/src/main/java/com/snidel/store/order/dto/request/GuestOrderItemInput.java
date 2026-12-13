package com.snidel.store.order.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record GuestOrderItemInput(
        @NotNull(message = "Biến thể sản phẩm không được để trống.")
        Long variantId,

        @NotNull(message = "Số lượng không được để trống.")
        @Min(value = 1, message = "Số lượng phải từ 1 đến 20.")
        @Max(value = 20, message = "Số lượng phải từ 1 đến 20.")
        Integer quantity
) {
}
