package com.snidel.store.admin.dto.request;

import com.snidel.store.identity.domain.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdminCreateUserRequest(
        @NotBlank(message = "UID Firebase không được để trống.")
        @Size(max = 128, message = "UID Firebase tối đa 128 ký tự.")
        String firebaseUid,

        @NotBlank(message = "Email không được để trống.")
        @Email(message = "Email không đúng định dạng.")
        @Size(max = 255, message = "Email tối đa 255 ký tự.")
        String email,

        @NotBlank(message = "Họ tên không được để trống.")
        @Size(max = 150, message = "Họ tên tối đa 150 ký tự.")
        String fullName,

        @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự.")
        String phone,

        @NotNull(message = "Vai trò không được để trống.")
        UserRole role
) {
}
