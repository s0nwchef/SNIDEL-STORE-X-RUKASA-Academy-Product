package com.snidel.store.catalog.dto.response;

import com.snidel.store.catalog.domain.CatalogStatus;
import com.snidel.store.catalog.domain.EditLabel;
import com.snidel.store.catalog.entity.Category;
import com.snidel.store.catalog.entity.Product;

import java.math.BigDecimal;
import java.util.List;

public record ProductDetailResponse(
        Long id,
        String name,
        String slug,
        CategoryResponse category,
        String editionCode,
        EditLabel editLabel,
        String description,
        String stylingNote,
        BigDecimal basePrice,
        CatalogStatus status,
        List<ProductVariantResponse> variants,
        List<ProductImageResponse> images
) {
    public static ProductDetailResponse of(
            Product product,
            Category category,
            List<ProductVariantResponse> variants,
            List<ProductImageResponse> images
    ) {
        return new ProductDetailResponse(
                product.getId(),
                product.getName(),
                product.getSlug(),
                CategoryResponse.from(category),
                product.getEditionCode(),
                product.getEditLabel(),
                product.getDescription(),
                product.getStylingNote(),
                product.getBasePrice(),
                product.getStatus(),
                variants,
                images
        );
    }
}
