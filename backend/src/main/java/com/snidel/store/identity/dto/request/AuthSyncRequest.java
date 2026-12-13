package com.snidel.store.identity.dto.request;

import jakarta.validation.constraints.Size;

public record AuthSyncRequest(
        @Size(max = 150, message = "Họ tên tối đa 150 ký tự.")
        String fullName,

        @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự.")
        String phone
) {
}
