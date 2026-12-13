package com.snidel.store.catalog.api;

import java.math.BigDecimal;

public record VariantSnapshot(
        Long variantId,
        Long productId,
        String productName,
        String productSlug,
        String sku,
        String colorName,
        String size,
        String imageUrl,
        BigDecimal unitPrice,
        int stock,
        boolean active
) {
}
