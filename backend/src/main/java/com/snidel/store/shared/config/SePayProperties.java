package com.snidel.store.shared.config;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.sepay")
public record SePayProperties(
        @NotBlank(message = "app.sepay.merchant-id is required") String merchantId,
        @NotBlank(message = "app.sepay.secret-key (SEPAY_SECRET_KEY) is required") String secretKey,
        @NotBlank(message = "app.sepay.checkout-url is required") String checkoutUrl,
        long webhookToleranceSeconds,
        long checkoutTtlMinutes
) {
    public SePayProperties {
        if (merchantId == null || merchantId.isBlank()) {
            merchantId = "snidel_sandbox_merchant";
        }
        if (checkoutUrl == null || checkoutUrl.isBlank()) {
            checkoutUrl = "https://pay-sandbox.sepay.vn/v1/checkout/init";
        }
        if (webhookToleranceSeconds <= 0) {
            webhookToleranceSeconds = 300;
        }
        if (checkoutTtlMinutes <= 0) {
            checkoutTtlMinutes = 30;
        }
    }
}
