package com.snidel.store.order.dto.request;

import com.snidel.store.order.domain.OrderStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TransitionOrderStatusRequest(
        @NotNull(message = "Trạng thái đích không được để trống.")
        OrderStatus targetStatus,

        @Size(max = 500, message = "Lý do tối đa 500 ký tự.")
        String reason,

        Boolean restock
) {
}
