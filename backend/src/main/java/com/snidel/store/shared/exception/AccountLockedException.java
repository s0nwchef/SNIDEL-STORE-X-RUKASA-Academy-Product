package com.snidel.store.shared.exception;

import org.springframework.http.HttpStatus;

public class AccountLockedException extends AppException {

    public AccountLockedException(String message) {
        super(HttpStatus.LOCKED, "ACCOUNT_LOCKED", message);
    }

    public AccountLockedException() {
        this("Tài khoản của bạn đang bị khóa. Vui lòng liên hệ quản trị viên.");
    }
}
