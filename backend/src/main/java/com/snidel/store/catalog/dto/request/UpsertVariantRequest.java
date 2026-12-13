package com.snidel.store.catalog.dto.request;

import com.snidel.store.catalog.domain.CatalogStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record UpsertVariantRequest(
        @NotBlank(message = "SKU không được để trống.")
        @Size(max = 64, message = "SKU tối đa 64 ký tự.")
        String sku,

        @NotBlank(message = "Tên màu không được để trống.")
        @Size(max = 60, message = "Tên màu tối đa 60 ký tự.")
        String colorName,

        @Size(max = 7, message = "Mã màu hex tối đa 7 ký tự.")
        String colorHex,

        @NotBlank(message = "Kích cỡ không được để trống.")
        @Size(max = 16, message = "Kích cỡ tối đa 16 ký tự.")
        String size,

        @NotNull(message = "Giá bán không được để trống.")
        @DecimalMin(value = "0", message = "Giá bán phải lớn hơn hoặc bằng 0.")
        BigDecimal price,

        @DecimalMin(value = "0", message = "Giá gốc phải lớn hơn hoặc bằng 0.")
        BigDecimal compareAtPrice,

        @NotNull(message = "Tồn kho không được để trống.")
        @Min(value = 0, message = "Tồn kho phải lớn hơn hoặc bằng 0.")
        Integer stock,

        CatalogStatus status
) {
}
