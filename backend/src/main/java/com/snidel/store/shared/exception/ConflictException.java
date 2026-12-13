package com.snidel.store.shared.exception;

import org.springframework.http.HttpStatus;

public class ConflictException extends AppException {

    public ConflictException(String code, String message, String field) {
        super(HttpStatus.CONFLICT, code, message, field);
    }

    public ConflictException(String code, String message) {
        super(HttpStatus.CONFLICT, code, message);
    }

    public ConflictException(String message) {
        this("CONFLICT", message);
    }
}
