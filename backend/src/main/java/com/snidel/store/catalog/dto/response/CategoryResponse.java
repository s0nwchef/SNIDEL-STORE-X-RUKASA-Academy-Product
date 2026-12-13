package com.snidel.store.catalog.dto.response;

import com.snidel.store.catalog.domain.CatalogStatus;
import com.snidel.store.catalog.entity.Category;

public record CategoryResponse(
        Long id,
        String name,
        String slug,
        String description,
        int displayOrder,
        CatalogStatus status
) {
    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getDisplayOrder(),
                category.getStatus()
        );
    }
}
