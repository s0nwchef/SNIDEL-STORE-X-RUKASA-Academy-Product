package com.snidel.store.order.dto.response;

import java.math.BigDecimal;

public record TopSellingProductResponse(
        Long productId,
        String productName,
        int unitsSold,
        BigDecimal revenue
) {
}
