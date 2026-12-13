package com.snidel.store.shared.exception;

import org.springframework.http.HttpStatus;

public class BadRequestException extends AppException {

    public BadRequestException(String code, String message, String field) {
        super(HttpStatus.BAD_REQUEST, code, message, field);
    }

    public BadRequestException(String message) {
        super(HttpStatus.BAD_REQUEST, "BAD_REQUEST", message);
    }
}
