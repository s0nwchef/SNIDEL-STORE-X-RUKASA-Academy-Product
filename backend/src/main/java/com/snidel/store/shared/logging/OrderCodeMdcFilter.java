package com.snidel.store.shared.logging;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Puts the order code from order-scoped HTTP paths into SLF4J MDC so every log line
 * during the request carries {@code orderCode} (and it is cleared afterwards).
 */
@Component
public class OrderCodeMdcFilter extends OncePerRequestFilter {

    public static final String MDC_KEY = "orderCode";

    private static final Pattern ORDER_PATH_PATTERN =
            Pattern.compile("^/api/v1/(?:admin/)?orders/(SO-[^/]+)(?:/.*)?$");

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String orderCode = extractOrderCode(request.getRequestURI());
        if (orderCode != null) {
            MDC.put(MDC_KEY, orderCode);
        }
        try {
            filterChain.doFilter(request, response);
        } finally {
            MDC.remove(MDC_KEY);
        }
    }

    static String extractOrderCode(String uri) {
        if (uri == null) {
            return null;
        }
        Matcher matcher = ORDER_PATH_PATTERN.matcher(uri);
        return matcher.matches() ? matcher.group(1) : null;
    }
}
