package com.snidel.store.shared.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.sepay")
public record SePayProperties(
        String merchantId,
        String secretKey,
        String checkoutUrl,
        long webhookToleranceSeconds,
        long checkoutTtlMinutes
) {
    public SePayProperties {
        if (merchantId == null || merchantId.isBlank()) {
            merchantId = "snidel_sandbox_merchant";
        }
        if (secretKey == null) {
            secretKey = "";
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
