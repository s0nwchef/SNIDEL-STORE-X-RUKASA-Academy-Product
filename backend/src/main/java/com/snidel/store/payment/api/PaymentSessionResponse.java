package com.snidel.store.payment.api;

import com.snidel.store.payment.domain.PaymentMethod;

import java.util.Map;

public record PaymentSessionResponse(
        PaymentMethod provider,
        boolean requiresRedirect,
        String checkoutUrl,
        Map<String, String> formFields
) {
}
