package com.snidel.store.catalog.dto.response;

import com.snidel.store.catalog.domain.CatalogStatus;
import com.snidel.store.catalog.entity.ProductVariant;

import java.math.BigDecimal;

public record ProductVariantResponse(
        Long id,
        String sku,
        String colorName,
        String colorHex,
        String size,
        BigDecimal price,
        BigDecimal compareAtPrice,
        int stock,
        CatalogStatus status
) {
    public static ProductVariantResponse from(ProductVariant variant) {
        return new ProductVariantResponse(
                variant.getId(),
                variant.getSku(),
                variant.getColorName(),
                variant.getColorHex(),
                variant.getSize(),
                variant.getPrice(),
                variant.getCompareAtPrice(),
                variant.getStock(),
                variant.getStatus()
        );
    }
}
