package com.snidel.store.shared.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public abstract class AppException extends RuntimeException {

    private final HttpStatus status;
    private final String code;
    private final String field;

    protected AppException(HttpStatus status, String code, String message, String field) {
        super(message);
        this.status = status;
        this.code = code;
        this.field = field;
    }

    protected AppException(HttpStatus status, String code, String message) {
        this(status, code, message, null);
    }
}
