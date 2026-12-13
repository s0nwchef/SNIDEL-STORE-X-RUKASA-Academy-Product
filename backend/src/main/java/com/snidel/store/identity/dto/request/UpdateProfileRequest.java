package com.snidel.store.identity.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Họ tên không được để trống.")
        @Size(max = 150, message = "Họ tên tối đa 150 ký tự.")
        String fullName,

        @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự.")
        @Pattern(regexp = "^$|^[0-9+\\-\\s]{8,20}$", message = "Số điện thoại không hợp lệ.")
        String phone
) {
}
