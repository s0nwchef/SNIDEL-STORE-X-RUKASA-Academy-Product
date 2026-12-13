package com.snidel.store.cart.dto.response;

import java.math.BigDecimal;

public record CartItemResponse(
        Long id,
        Long variantId,
        Long productId,
        String productName,
        String productSlug,
        String sku,
        String colorName,
        String size,
        String imageUrl,
        BigDecimal unitPrice,
        int quantity,
        int availableStock,
        BigDecimal lineTotal
) {
}
