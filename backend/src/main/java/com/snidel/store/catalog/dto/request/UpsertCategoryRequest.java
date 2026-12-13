package com.snidel.store.catalog.dto.request;

import com.snidel.store.catalog.domain.CatalogStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpsertCategoryRequest(
        @NotBlank(message = "Tên danh mục không được để trống.")
        @Size(max = 120, message = "Tên danh mục tối đa 120 ký tự.")
        String name,

        @NotBlank(message = "Slug danh mục không được để trống.")
        @Size(max = 140, message = "Slug danh mục tối đa 140 ký tự.")
        String slug,

        String description,

        Integer displayOrder,

        CatalogStatus status
) {
}
