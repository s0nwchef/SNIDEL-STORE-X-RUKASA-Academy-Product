package com.snidel.store.catalog.dto.response;

import com.snidel.store.catalog.entity.ProductImage;

public record ProductImageResponse(
        Long id,
        String colorName,
        String imageUrl,
        String altText,
        boolean isPrimary,
        int displayOrder
) {
    public static ProductImageResponse from(ProductImage image) {
        return new ProductImageResponse(
                image.getId(),
                image.getColorName(),
                image.getImageUrl(),
                image.getAltText(),
                image.isPrimary(),
                image.getDisplayOrder()
        );
    }
}
