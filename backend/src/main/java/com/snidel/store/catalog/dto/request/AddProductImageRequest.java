package com.snidel.store.catalog.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddProductImageRequest(
        @Size(max = 60, message = "Tên màu tối đa 60 ký tự.")
        String colorName,

        @NotBlank(message = "URL hình ảnh không được để trống.")
        @Size(max = 500, message = "URL hình ảnh tối đa 500 ký tự.")
        String imageUrl,

        @Size(max = 255, message = "Văn bản thay thế tối đa 255 ký tự.")
        String altText,

        Boolean isPrimary,

        Integer displayOrder
) {
}
