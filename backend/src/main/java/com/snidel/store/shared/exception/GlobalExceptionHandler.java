package com.snidel.store.shared.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.net.URI;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final MediaType PROBLEM_JSON = MediaType.APPLICATION_PROBLEM_JSON;

    @ExceptionHandler(AppException.class)
    public ResponseEntity<ProblemDetail> handleAppException(AppException ex, HttpServletRequest request) {
        return buildProblem(
                ex.getStatus(),
                titleFor(ex.getStatus()),
                ex.getMessage(),
                ex.getCode(),
                ex.getField(),
                request
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ProblemDetail> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex,
            HttpServletRequest request
    ) {
        FieldError firstError = ex.getBindingResult().getFieldErrors().stream().findFirst().orElse(null);
        String field = firstError != null ? firstError.getField() : null;
        String detail = firstError != null ? firstError.getDefaultMessage() : "Dữ liệu đầu vào không hợp lệ.";
        return buildProblem(
                HttpStatus.BAD_REQUEST,
                "Dữ liệu không hợp lệ",
                detail,
                "VALIDATION_ERROR",
                field,
                request
        );
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ProblemDetail> handleConstraintViolation(
            ConstraintViolationException ex,
            HttpServletRequest request
    ) {
        var first = ex.getConstraintViolations().stream().findFirst().orElse(null);
        String field = first != null ? first.getPropertyPath().toString() : null;
        String detail = first != null ? first.getMessage() : "Dữ liệu đầu vào không hợp lệ.";
        return buildProblem(
                HttpStatus.BAD_REQUEST,
                "Dữ liệu không hợp lệ",
                detail,
                "VALIDATION_ERROR",
                field,
                request
        );
    }

    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ProblemDetail> handleHandlerMethodValidation(
            HandlerMethodValidationException ex,
            HttpServletRequest request
    ) {
        String detail = ex.getAllErrors().stream()
                .map(err -> err.getDefaultMessage())
                .filter(msg -> msg != null && !msg.isBlank())
                .findFirst()
                .orElse("Tham số yêu cầu không hợp lệ.");
        return buildProblem(
                HttpStatus.BAD_REQUEST,
                "Dữ liệu không hợp lệ",
                detail,
                "VALIDATION_ERROR",
                null,
                request
        );
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ProblemDetail> handleMalformedInput(Exception ex, HttpServletRequest request) {
        return buildProblem(
                HttpStatus.BAD_REQUEST,
                "Dữ liệu không đúng định dạng",
                "Dữ liệu JSON gửi lên không đúng định dạng hoặc sai kiểu giá trị.",
                "INVALID_PAYLOAD",
                null,
                request
        );
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ProblemDetail> handleAccessDenied(AccessDeniedException ex, HttpServletRequest request) {
        return buildProblem(
                HttpStatus.FORBIDDEN,
                "Không đủ quyền",
                "Bạn không có quyền thực hiện thao tác này.",
                "FORBIDDEN",
                null,
                request
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ProblemDetail> handleUnexpected(Exception ex, HttpServletRequest request) {
        log.error("Unhandled server error on {} {}", request.getMethod(), request.getRequestURI(), ex);
        return buildProblem(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Lỗi hệ thống",
                "Hệ thống đang gặp sự cố. Vui lòng thử lại sau.",
                "INTERNAL_ERROR",
                null,
                request
        );
    }

    private static ResponseEntity<ProblemDetail> buildProblem(
            HttpStatus status,
            String title,
            String detail,
            String code,
            String field,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setType(URI.create("about:blank"));
        problem.setTitle(title);
        problem.setInstance(URI.create(request.getRequestURI()));
        problem.setProperty("code", code);
        problem.setProperty("field", field);
        return ResponseEntity.status(status).contentType(PROBLEM_JSON).body(problem);
    }

    private static String titleFor(HttpStatus status) {
        return switch (status) {
            case BAD_REQUEST -> "Dữ liệu không hợp lệ";
            case UNAUTHORIZED -> "Chưa xác thực";
            case FORBIDDEN -> "Không đủ quyền";
            case NOT_FOUND -> "Không tìm thấy tài nguyên";
            case CONFLICT -> "Xung đột dữ liệu";
            case LOCKED -> "Tài khoản đang bị khóa";
            default -> status.getReasonPhrase();
        };
    }
}
